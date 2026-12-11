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
| `app.js` | 号データの読み込みと表示（天気イラスト・記事写真を含む） |
| `weather-icons.js` | 天気イラスト（オリジナルのインラインSVG 7種類）と、天気文からの自動判定 |
| `editions/images/` | 記事の写真（Wikimedia Commons などのライセンス明記のフリー素材） |
| `style.css` | 見た目（大きめ・太め・高コントラストの文字） |
| `fonts.css`, `fonts/*.woff2` | Noto Sans JP（太さ500と700）の自己ホスト。Google Fonts 配布の分割 woff2 一式 |
| `fonts/OFL.txt` | Noto Sans JP のライセンス（SIL Open Font License 1.1） |
| `sw.js` | ホーム画面追加用。ネット優先で取得し、オフライン時だけキャッシュを使う |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | ホーム画面追加用 |
| `editions/YYYY-MM-DD-am.json` / `-pm.json` | 1号ぶんのデータ |
| `editions/index.json` | 号の一覧と最新号 |
| `.nojekyll` | GitHub Pages の Jekyll 処理を無効化 |

## 天気のイラスト（`weather_icon`、任意）

号の JSON のトップレベルに `"weather_icon"` を書くと、天気欄にイラストが出ます。
```json
"weather": "きょうの尼崎・神戸あたりの天気は、くもり時々晴れです。…",
"weather_icon": "partly-cloudy",
```
使える値:

| 値 | 意味 |
|---|---|
| `sunny` | 晴れ |
| `cloudy` | くもり |
| `partly-cloudy` | くもり時々晴れ・晴れ時々くもり |
| `rainy` | 雨 |
| `snowy` | 雪 |
| `cloudy-to-rain` | くもりのち雨・晴れのち雨 |
| `thunder` | 雷 |

- 省略した場合や、上にない値を書いた場合は、`weather` の日本語本文から自動で判定します（「天気は、〜です」の部分を見る）。
- 判定できないとき（例: 「天気ははっきりしません」）は、イラストなしで天気の文だけを表示します。
- イラストは `weather-icons.js` の中のオリジナルSVGです。

## 記事の写真（任意）

各記事に、次のフィールドを付けると見出しの下に写真が出ます。写真がない記事はそのまま表示されます。
```json
{
  "title": "記事の見出し",
  "body": "本文…",
  "sources": ["https://example.com/article1"],
  "image": "editions/images/2026-12-12-am-1.jpg",
  "image_alt": "写真の説明（目の不自由な方のための代替テキスト）",
  "image_credit": "写真: 作者名 / Wikimedia Commons (CC BY-SA 4.0)",
  "image_source_url": "https://commons.wikimedia.org/wiki/File:Example.jpg"
}
```
- `image`: リポジトリ内の画像パス。`editions/images/` の中だけ使えます（外部URLは表示されません）。
- `image_alt`: 写真の説明。
- `image_credit`: 写真の下に、リンクなしの文字で表示されます。
- `image_source_url`: 写真の元ページ。一番下の折りたたみ「ご家族の確認用（出典）」に「N. 写真」として載ります。
- 画像ファイルが読めないときは、写真の部分ごと表示されません（レイアウトは崩れません）。

### 写真のルール（著作権）
- **報道機関（NHK・朝日新聞・日刊スポーツなど）のニュース写真は、コピーも直リンクもしません。**
- 使うのは、Wikimedia Commons などで**ライセンスが明記されたフリー素材**だけです。使えるライセンス: パブリックドメイン（PD）、CC0、CC BY、CC BY-SA。
- ライセンスと作者名は、Commons API の `imageinfo`（`prop=imageinfo&iiprop=url|extmetadata`）の `extmetadata` にある `LicenseShortName` と `Artist` で確認します。
- 画像は幅800〜1000px程度の JPEG にして `editions/images/YYYY-MM-DD-am-N.jpg`（N は記事番号）として保存します。
- `image_credit` には「写真: 作者名 / Wikimedia Commons (ライセンス)」と書きます（PD・CC0 でも作者名を書く）。
- 合うフリー写真が見つからない記事は、写真を付けずに出します。
- 写真はその記事の出来事そのものとは限りません（イメージ写真）。その場合は `image_alt` に「（イメージ写真）」と書きます。

## 新しい号を追加する

`editions/` に号の JSON を1つ追加し、`editions/index.json` を更新して push するだけです。
HTML や JS を触る必要はありません。詳しい手順は [HOW_TO_PUBLISH.md](HOW_TO_PUBLISH.md) を見てください。
