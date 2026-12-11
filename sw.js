/* やさしいニュース サービスワーカー
   - 見た目のファイル（HTML/CSS/JS/アイコン）: ネット優先。つながらないときだけキャッシュ。
   - 号のデータ（editions/*.json）: 必ずネットから取る（最新号が出るように）。つながらないときだけキャッシュ。
   - 記事の写真（editions/images/*）: ネット優先。取れたらキャッシュし、オフラインではキャッシュを使う。
   - 天気イラストは weather-icons.js の中のSVGなので、JS と一緒にキャッシュされる。
   画面のデザインを変えたときは、下の CACHE の数字を上げてください。 */
var CACHE = "yasashii-news-v3";
var SHELL = ["./", "./index.html", "./list.html", "./issue.html", "./style.css", "./app.js",
  "./fonts.css", "./weather-icons.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  var isData = url.pathname.indexOf("/editions/") !== -1;
  var isFont = url.pathname.indexOf("/fonts/") !== -1 && url.pathname.indexOf(".woff2") !== -1;
  var isImage = url.pathname.indexOf("/editions/images/") !== -1;

  // フォントファイル: 名前が変わらないのでキャッシュ優先（オフラインでも Noto Sans JP で表示）
  // 記事の写真: まずネットから取り、つながらないときはキャッシュ（オフラインでも写真が出るように）
  if (isImage) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || new Response("", { status: 503, statusText: "オフライン" });
        });
      })
    );
    return;
  }

  if (isFont) {
    event.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      });
    }));
    return;
  }
  var netReq = isData ? new Request(req, { cache: "no-store" }) : req;

  event.respondWith(
    fetch(netReq).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        // キャッシュには時刻付きの ?v= を外したキーで保存
        var key = isData ? url.origin + url.pathname : req;
        caches.open(CACHE).then(function (c) { c.put(key, copy); });
      }
      return res;
    }).catch(function () {
      var key = isData ? url.origin + url.pathname : req;
      return caches.match(key, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./index.html");
        return new Response("", { status: 503, statusText: "オフライン" });
      });
    })
  );
});
