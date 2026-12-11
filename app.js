/* やさしいニュース — 号の読み込みと表示
   - トップ (index.html): editions/index.json の latest の号を表示
   - 号のページ (issue.html?id=YYYY-MM-DD-am|pm): 指定の号を表示
   - 一覧 (list.html): editions/index.json の一覧を新しい順に表示
   キャッシュ対策: JSON は毎回 fetch(..., {cache:"no-store"}) で取り、URL に時刻を付けます。 */
(function () {
  "use strict";
  var WEEKDAYS = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
  var ID_RE = /^\d{4}-\d{2}-\d{2}-(am|pm)$/;

  function $(id) { return document.getElementById(id); }

  function bust(url) {
    return url + (url.indexOf("?") >= 0 ? "&" : "?") + "v=" + Date.now();
  }

  function getJSON(url) {
    return fetch(bust(url), { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error(url + " " + res.status);
      return res.json();
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function weekdayOf(ed) {
    if (ed.weekday) return ed.weekday;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ed.date || "");
    if (!m) return "";
    return WEEKDAYS[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
  }

  function editionLabel(ed) {
    if (ed.edition === "am") return "朝刊";
    if (ed.edition === "pm") return "夕刊";
    if (ed.edition) return ed.edition;
    return /-pm$/.test(ed.id || "") ? "夕刊" : "朝刊";
  }

  function dateLabel(ed) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ed.date || ed.id || "");
    if (!m) return "";
    return (+m[1]) + "年" + (+m[2]) + "月" + (+m[3]) + "日（" + weekdayOf(ed) + "）";
  }

  // 写真はリポジトリ内の相対パスだけ許可（外部サイトの画像・直リンクは表示しない）
  function safeImagePath(src) {
    if (typeof src !== "string") return null;
    src = src.trim().replace(/^\.\//, "");
    if (!/^editions\/images\/[A-Za-z0-9._\-\/]+\.(jpe?g|png|webp|gif)$/i.test(src)) return null;
    if (src.indexOf("..") !== -1) return null;
    return "./" + src;
  }

  function photoFigure(a) {
    var src = safeImagePath(a.image);
    if (!src) return null;
    var fig = el("figure", "photo");
    var img = document.createElement("img");
    img.src = src;
    img.alt = a.image_alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () { fig.remove(); });
    fig.appendChild(img);
    if (a.image_credit) fig.appendChild(el("figcaption", "credit", a.image_credit));
    return fig;
  }

  function renderEdition(ed, isLatest) {
    var main = $("content");
    main.textContent = "";

    // 題字
    var head = el("header", "masthead");
    head.appendChild(el("p", "kicker", isLatest ? "きょうの" : "むかしの号"));
    head.appendChild(el("h1", null, "やさしいニュース"));
    var dl = el("div", "dateline");
    dl.appendChild(el("span", "date", dateLabel(ed)));
    dl.appendChild(el("span", "edition", editionLabel(ed)));
    head.appendChild(dl);
    main.appendChild(head);
    document.title = "やさしいニュース " + dateLabel(ed) + " " + editionLabel(ed);

    // 天気
    if (ed.weather) {
      var w = el("section", "weather");
      var kind = window.YasashiiWeather ? window.YasashiiWeather.resolve(ed) : null;
      if (kind) {
        var ic = el("div", "weather-icon");
        ic.innerHTML = window.YasashiiWeather.svg(kind);
        ic.setAttribute("data-kind", kind);
        w.appendChild(ic);
        w.classList.add("has-icon");
      }
      var wt = el("div", "weather-text");
      wt.appendChild(el("p", "label", "てんき"));
      wt.appendChild(el("p", "body", ed.weather));
      w.appendChild(wt);
      main.appendChild(w);
    }

    // 記事
    (ed.articles || []).forEach(function (a, i) {
      var sec = el("section", "article");
      sec.appendChild(el("p", "num", "ニュース　" + (i + 1)));
      sec.appendChild(el("h2", null, a.title || ""));
      var fig = photoFigure(a);
      if (fig) sec.appendChild(fig);
      var p = el("p", "body");
      String(a.body || "").split(/\n+/).forEach(function (line) {
        line = line.trim();
        if (line) p.appendChild(el("span", "line", line));
      });
      sec.appendChild(p);
      main.appendChild(sec);
    });

    // ひとこと
    if (ed.talk) {
      var t = el("section", "talk");
      t.appendChild(el("h2", null, "ひとこと　お話しましょう"));
      t.appendChild(el("p", null, ed.talk));
      main.appendChild(t);
    }

    main.appendChild(el("p", "end-mark", "— おわり —"));

    // 案内（大きなリンク）
    var nav = el("nav", "nav-links");
    var top = el("a", null, "いちばん上にもどる");
    top.href = "#top";
    nav.appendChild(top);
    var list = el("a", null, "むかしの号を見る");
    list.href = "./list.html";
    nav.appendChild(list);
    if (!isLatest) {
      var latest = el("a", null, "いちばん新しい号を見る");
      latest.href = "./";
      nav.appendChild(latest);
    }
    main.appendChild(nav);

    // ご家族の確認用
    var det = document.createElement("details");
    det.className = "family";
    det.appendChild(el("summary", null, "ご家族の確認用（出典）"));
    var ul = document.createElement("ul");
    function addSrc(label, urls) {
      (urls || []).forEach(function (u) {
        if (!/^https?:\/\//.test(u)) return;
        var li = document.createElement("li");
        li.appendChild(document.createTextNode(label + "："));
        var a = el("a", null, u);
        a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer";
        li.appendChild(a);
        ul.appendChild(li);
      });
    }
    addSrc("天気", ed.weather_sources);
    (ed.articles || []).forEach(function (a, i) {
      addSrc((i + 1) + ". " + (a.title || ""), a.sources);
      if (safeImagePath(a.image) && a.image_source_url) addSrc((i + 1) + ". 写真", [a.image_source_url]);
    });
    if (!ul.children.length) ul.appendChild(el("li", null, "出典の記録はありません。"));
    det.appendChild(ul);
    main.appendChild(det);
  }

  function showError() {
    var main = $("content");
    main.textContent = "";
    var head = el("header", "masthead");
    head.appendChild(el("h1", null, "やさしいニュース"));
    main.appendChild(head);
    main.appendChild(el("p", "message", "ニュースを読みこめませんでした。少し時間をおいて、もう一度開いてください。"));
    var nav = el("nav", "nav-links");
    var a = el("a", null, "むかしの号を見る"); a.href = "./list.html"; nav.appendChild(a);
    var b = el("a", null, "いちばん新しい号を見る"); b.href = "./"; nav.appendChild(b);
    main.appendChild(nav);
  }

  function sortKey(e) { return e.id || ""; }

  function loadIssue() {
    var params = new URLSearchParams(location.search);
    var wanted = params.get("id");
    getJSON("editions/index.json").then(function (idx) {
      var latest = idx.latest || (idx.editions && idx.editions.length ? idx.editions.slice().sort(function (a, b) { return sortKey(a) < sortKey(b) ? 1 : -1; })[0].id : null);
      var id = wanted && ID_RE.test(wanted) ? wanted : latest;
      if (!id || !ID_RE.test(id)) throw new Error("no edition");
      return getJSON("editions/" + id + ".json").then(function (ed) {
        ed.id = ed.id || id;
        renderEdition(ed, id === latest);
      });
    }).catch(showError);
  }

  function loadList() {
    getJSON("editions/index.json").then(function (idx) {
      var eds = (idx.editions || []).slice().sort(function (a, b) { return sortKey(a) < sortKey(b) ? 1 : -1; });
      var ul = $("issues");
      ul.textContent = "";
      if (!eds.length) { ul.appendChild(el("li", null, "まだ号がありません。")); return; }
      eds.forEach(function (e) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "./issue.html?id=" + encodeURIComponent(e.id);
        var left = el("span", "when");
        left.appendChild(el("span", "d", dateLabel(e)));
        if (e.id === idx.latest) left.appendChild(el("span", "latest", "いちばん新しい号"));
        a.appendChild(left);
        a.appendChild(el("span", "edition", editionLabel(e)));
        li.appendChild(a);
        ul.appendChild(li);
      });
    }).catch(function () {
      $("issues").appendChild(el("li", "message", "一覧を読みこめませんでした。"));
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "list") loadList(); else loadIssue();
    registerSW();
  });
})();
