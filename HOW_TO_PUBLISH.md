# 新しい号の出し方（毎日 朝7時=朝刊 / 夕方4時=夕刊）

作業場所: `/workspace/yasashii-news`（なければ `gh repo clone le01cadavre08exquis-art/yasashii-news /workspace/yasashii-news`）

## 手順

### 0. 最新の状態にする
```bash
cd /workspace/yasashii-news
git pull --rebase origin main
```

### 1. 号のファイルを作る
ファイル名の規則: `editions/YYYY-MM-DD-am.json`（朝刊）または `editions/YYYY-MM-DD-pm.json`（夕刊）
- 日付は日本時間のその日。朝刊は `-am`、夕刊は `-pm`。
- 例: 2026-12-12 の夕刊 → `editions/2026-12-12-pm.json`

形式（UTF-8、JSON）:
```json
{
  "id": "2026-12-12-am",
  "date": "2026-12-12",
  "weekday": "土曜日",
  "edition": "朝刊",
  "weather": "きょうの天気を、やさしい言葉で2文くらい。",
  "articles": [
    {
      "title": "記事の見出し",
      "body": "本文の1文目。\n本文の2文目。\n本文の3文目。",
      "sources": ["https://example.com/article1"]
    }
  ],
  "talk": "ひとこと お話しましょう の問いかけ",
  "weather_sources": ["https://tenki.jp/forecast/6/31/6310/28202/10days.html"]
}
```
- `id` はファイル名から `.json` を除いたものと同じにする。
- `edition` は `"朝刊"` か `"夕刊"`（`"am"` / `"pm"` でも表示できる）。
- `weekday` は省略可（省略すると日付から自動計算）。
- `articles` は4〜5本。`body` の `\n` で文ごとに改行して表示される。
- `sources` は出典URLの配列（家族用に一番下の「ご家族の確認用」にだけ表示される）。
- 既存の `editions/2026-12-11-am.json` が見本。

### 2. 一覧 `editions/index.json` を更新する
新しい号の項目を `editions` 配列に追加し、`latest` を新しい号の id にする。
（並び順はどちらでもよい。表示は id の新しい順に自動で並ぶ。同じ日は `-pm` が `-am` より新しい。）
```json
{
  "latest": "2026-12-12-am",
  "editions": [
    { "id": "2026-12-11-am", "date": "2026-12-11", "weekday": "金曜日", "edition": "朝刊" },
    { "id": "2026-12-12-am", "date": "2026-12-12", "weekday": "土曜日", "edition": "朝刊" }
  ]
}
```
同じ号を作り直す場合は、ファイルを上書きするだけでよい（index.json は変えなくてよい）。

### 3. JSON が正しいか確認する
```bash
python3 -m json.tool editions/2026-12-12-am.json > /dev/null && python3 -m json.tool editions/index.json > /dev/null && echo OK
```
`OK` が出なければ JSON の書き間違い（カンマ、引用符など）を直す。

### 4. commit して push する
```bash
git add editions/
git commit -m "やさしいニュース 2026-12-12 朝刊を追加"
git push origin main
```

### 5. 反映を確認する
push の1〜2分後に GitHub Pages が更新される。
```bash
curl -s "https://le01cadavre08exquis-art.github.io/yasashii-news/editions/index.json?v=$(date +%s)"
curl -s -o /dev/null -w "%{http_code}\n" https://le01cadavre08exquis-art.github.io/yasashii-news/
```
`latest` が新しい号になっていれば完了。

## 注意
- 号のデータ以外（HTML/CSS/JS/アイコン）は通常さわらない。デザインを変えた場合は `sw.js` の `CACHE` の番号（`yasashii-news-v1`）を上げる。
- ブラウザのキャッシュ対策として、ページは JSON を毎回 `cache: "no-store"` ＋ 時刻付きURLで読み込む。サービスワーカーもネット優先。
- ほかのリポジトリ（yasashii-shanghai など）には push しない。
