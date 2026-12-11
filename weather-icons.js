/* やさしいニュース — 天気イラスト（オリジナルのインラインSVG）と天気の自動判定
   種類: sunny / cloudy / partly-cloudy / rainy / snowy / cloudy-to-rain / thunder */
(function () {
  "use strict";
  var INK = "#1a1a1a";
  var SUN = "#e3a21a";
  var SUN_EDGE = "#8a5a00";
  var CLOUD = "#d5d8dc";
  var CLOUD_DARK = "#aeb4bb";
  var RAIN = "#1d4f91";
  var BOLT = "#e0a100";

  function sun(cx, cy, r, rays) {
    var s = '<g stroke="' + INK + '" stroke-width="5" stroke-linecap="round">';
    if (rays !== false) {
      for (var i = 0; i < 8; i++) {
        var a = (Math.PI / 4) * i;
        var x1 = cx + Math.cos(a) * (r + 9), y1 = cy + Math.sin(a) * (r + 9);
        var x2 = cx + Math.cos(a) * (r + 22), y2 = cy + Math.sin(a) * (r + 22);
        s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
      }
    }
    s += '</g><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + SUN + '" stroke="' + INK + '" stroke-width="5"/>';
    return s;
  }

  // 雲（輪郭は濃い線、中は明るいグレー）
  function cloud(dx, dy, scale, fill) {
    dx = dx || 0; dy = dy || 0; scale = scale || 1;
    var d = "M38 104 C20 104 10 92 10 78 C10 65 20 55 32 55 C35 38 49 27 66 27 C84 27 98 39 100 55 C113 56 122 66 122 79 C122 93 111 104 96 104 Z";
    return '<g transform="translate(' + dx + ' ' + dy + ') scale(' + scale + ')">' +
      '<path d="' + d + '" fill="' + (fill || CLOUD) + '" stroke="' + INK + '" stroke-width="' + (5 / scale).toFixed(2) + '" stroke-linejoin="round"/></g>';
  }

  function drops(list) {
    var s = '<g stroke="' + RAIN + '" stroke-width="8" stroke-linecap="round">';
    list.forEach(function (p) { s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + (p[0] - 7) + '" y2="' + (p[1] + 20) + '"/>'; });
    return s + '</g>';
  }

  function flakes(list) {
    var s = '<g stroke="' + RAIN + '" stroke-width="4.5" stroke-linecap="round">';
    list.forEach(function (p) {
      var x = p[0], y = p[1], r = 9;
      s += '<line x1="' + (x - r) + '" y1="' + y + '" x2="' + (x + r) + '" y2="' + y + '"/>';
      s += '<line x1="' + (x - r / 2) + '" y1="' + (y - r * 0.87).toFixed(1) + '" x2="' + (x + r / 2) + '" y2="' + (y + r * 0.87).toFixed(1) + '"/>';
      s += '<line x1="' + (x - r / 2) + '" y1="' + (y + r * 0.87).toFixed(1) + '" x2="' + (x + r / 2) + '" y2="' + (y - r * 0.87).toFixed(1) + '"/>';
    });
    return s + '</g>';
  }

  var ICONS = {
    "sunny": function () { return sun(70, 70, 30); },
    "cloudy": function () { return cloud(14, 4, 1.0, CLOUD_DARK) + cloud(0, 6, 1.0); },
    "partly-cloudy": function () { return sun(50, 46, 24) + cloud(8, 18, 0.95); },
    "rainy": function () { return cloud(4, -8, 0.95) + drops([[40, 104], [70, 104], [100, 104]]); },
    "snowy": function () { return cloud(4, -8, 0.95) + flakes([[40, 116], [70, 116], [100, 116]]); },
    "cloudy-to-rain": function () {
      return cloud(-8, -16, 0.72) +
        '<g stroke="' + INK + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="96" y1="40" x2="122" y2="40"/><polyline points="113,30 124,40 113,50"/></g>' +
        '<g transform="translate(34 26) scale(0.78)">' + cloud(0, 0, 1) + drops([[40, 104], [70, 104], [100, 104]]) + '</g>';
    },
    "thunder": function () {
      return cloud(4, -12, 0.95) +
        '<polygon points="76,84 52,120 68,120 60,142 92,104 74,104 84,84" fill="' + BOLT + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        drops([[36, 106], [106, 106]]);
    }
  };

  var LABELS = {
    "sunny": "晴れ", "cloudy": "くもり", "partly-cloudy": "くもり時々晴れ", "rainy": "雨",
    "snowy": "雪", "cloudy-to-rain": "くもりのち雨", "thunder": "雷"
  };

  function svg(kind) {
    var f = ICONS[kind];
    if (!f) return "";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" role="img" aria-label="' + LABELS[kind] + 'のイラスト" focusable="false">' + f() + '</svg>';
  }

  // 日本語の天気文から種類を判定する
  function detect(text) {
    var t = String(text || "").replace(/\s+/g, "");
    if (!t) return null;
    // 「尼崎・神戸あたりの天気は、〜です。」の天気部分だけを見る（地名などを拾わない）
    var m = /天気は[、,]?(.+?)(?:です|でしょう|。|$)/.exec(t);
    var w = m ? m[1] : t;
    if (/雷|らい/.test(w)) return "thunder";
    if (/雪|みぞれ/.test(w)) return "snowy";
    if (/のち雨|後雨|から雨/.test(w)) return "cloudy-to-rain";
    if (/(くもり|曇り|曇)(ときどき|時々|一時|いちじ)(晴れ|はれ)/.test(w)) return "partly-cloudy";
    if (/(晴れ|はれ)(ときどき|時々|一時|いちじ)(くもり|曇り|曇)/.test(w)) return "partly-cloudy";
    if (/雨/.test(w)) return "rainy";
    if (/くもり|曇り|曇/.test(w)) return "cloudy";
    if (/晴れ|はれ|快晴/.test(w)) return "sunny";
    return null;
  }

  function resolve(ed) {
    var k = ed && ed.weather_icon ? String(ed.weather_icon).trim().toLowerCase() : "";
    if (ICONS[k]) return k;
    return detect(ed && ed.weather);
  }

  window.YasashiiWeather = { svg: svg, detect: detect, resolve: resolve, kinds: Object.keys(ICONS), labels: LABELS };
})();
