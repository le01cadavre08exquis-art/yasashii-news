# やさしいニュース

認知症の方も読みやすい、やさしい言葉のニュース。GitHub Pages で公開しています。

- 公開URL: https://le01cadavre08exquis-art.github.io/yasashii-news/
- むかしの号: https://le01cadavre08exquis-art.github.io/yasashii-news/list.html

ビルド不要の静的サイトです。外部のフォントやスクリプトは読み込みません。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | トップページ。`editions/index.json` の `latest` の号を表示 |
| `issue.html?id=YYYY-MM-DD-am` | 指定した号を表示（`am`=朝刊、`pm`=夕刊） |
| `list.html` | むかしの号の一覧（新しい順） |
| `app.js` | 号データの読み込みと表示 |
| `style.css` | 見た目（大きめ・太め・高コントラストの文字） |
| `fonts.css`, `fonts/*.woff2` | Noto Sans JP（太さ500と700）の自己ホスト。Google Fonts 配布の分割 woff2 一式 |
| `fonts/OFL.txt` | Noto Sans JP のライセンス（SIL Open Font License 1.1） |
| `sw.js` | ホーム画面追加用。ネット優先で取得し、オフライン時だけキャッシュを使う |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | ホーム画面追加用 |
| `editions/YYYY-MM-DD-am.json` / `-pm.json` | 1号ぶんのデータ |
| `editions/index.json` | 号の一覧と最新号 |
| `.nojekyll` | GitHub Pages の Jekyll 処理を無効化 |

## 新しい号を追加する

`editions/` に号の JSON を1つ追加し、`editions/index.json` を更新して push するだけです。
HTML や JS を触る必要はありません。詳しい手順は [HOW_TO_PUBLISH.md](HOW_TO_PUBLISH.md) を見てください。
