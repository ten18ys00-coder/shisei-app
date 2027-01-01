# 姿勢分析アプリ

- アプリ: https://ten18ys00-coder.github.io/shisei-app/
- お試し版: https://ten18ys00-coder.github.io/shisei-app/demo.html

院コードとパスコードでログインして使います。患者さんのお名前・メモ・コメントと撮った写真は、端末で院の鍵を使って暗号化してから保存されます（ほかの院や管理者からは読めません）。名前を含まない測定値だけが統計に使われます。

歩行分析（全院・お試し版）：患者さんの画面の「歩行を分析する」から、前から・後ろからの歩く動画を撮ると、片脚で支える時間の左右差・骨盤の落ち込み・上半身の傾き・膝の向きを計算します。動画は端末の中で解析し、院内版では実際の動画も見返しやすい大きさ（長辺960px・H.264）にまとめて、院ごとの鍵で暗号化して各院の保存先（Supabase Storage の videos バケット、院ごとのフォルダ）に保存します。ほさか整骨院へ集める（提供を許可した院のみ）のは、名前を含まない骨格の動き（目印の位置）と数値だけで、動画・写真・コメントは集めません。

骨盤の前傾・後傾（2026.12.03〜）：AIの目印では腰骨の前後がわからないため、側面の写真で先生が上前腸骨棘と上後腸骨棘をタップして角度を出す（目安 前傾5〜15°・総合スコアには入れない）。点は `views[側面].pel`、骨盤のまとめ（前傾・後傾、左右の高さ、前後の位置、ねじれ）は sessions の `data.pel` に足して保存し、院内システムのカルテから読む。

姿勢の撮影は、アプリ内のカメラでガイド線（体の中心線・頭とかかとの位置・方眼）と水平線（スマホの傾きセンサーと連動）を見ながら撮れます。歩行分析は前後に1本ずつ、または2〜3mの往復でも撮れ、レポート画像（PDF・印刷・共有）も作れます。

## 更新するときの決まり（患者さんの記録を必ず引き継ぐ）

- 患者さん・姿勢の記録・歩行の記録・写真は、どの版でも同じ保存先（Supabase の patients / sessions / gait_sessions と Storage の photos）を読み書きする。保存先や形式を変えるときは、前の版で保存したものを新しい版で自動で読み込める（移せる）ようにしてから公開する。
- 表や列は「足す」だけにして、消したり名前を変えたりしない。前の版で保存したデータに無い項目があっても、画面が止まらないようにする。
- 公開する前に、前の版で記録を作り、新しい版で開いて「患者さん・記録・コメント・写真」が全部出ることを確かめる。
- 端末の中だけに残っている古い記録（hosaka-posture-v1）は、ほさか整骨院でログインしたときに自動でクラウドに移す。
- 患者さん・記録が上書き・削除されると、直前の内容がデータベースの private.record_history に90日間残る（更新の不具合で消えても戻せる）。
- 更新したら、index.html と demo.html の `APP_VERSION`（例 2026.12.01）を新しい日付にし、`CHANGELOG` の先頭に、先生や各院に伝わる言葉で変更点を1〜3行足す。開いた人に「アップデートのお知らせ」が出て、開いたままの人には「新しい版があります」が出る。ほさか整骨院だけに関係する変更（Re:MOVE とのつながりなど）は、CHANGELOG の項目に `only:'hosaka'` をつけると他の院にはお知らせが出ない（index.html だけの変更なら demo.html はそのまま）。

## トップ選手との動作比較（2026.12.06〜・全院）

- 患者さんの画面の「トップ選手と比べる」から。ダッシュ・ピッチング・バッティング・ゴルフスイング（横から1本）、ジャンプの着地（正面と横）を動画で解析する。
- 長い動画は、まず粗く見て動きの中心を探し、その前後（2〜4秒）だけを最大60コマ/秒で解析する。スロー動画は「動画の速さ」で1/4・1/8を選ぶ（時間の計算に使う）。
- 決めの瞬間（足が着いた瞬間・リリース・インパクト・着地・いちばん沈んだ瞬間など）を自動で見つけ、先生が1コマずつ合わせ直せる（`ph`・手で直したものは `man`）。
- 角度の基準（お手本）は論文の平均値。コードの `MSP`（動きごとの瞬間・角度・基準・説明）と `MSRC`（出典）にまとめてある。スマホ動画の誤差として角度に約4°、割合に約2%を見込んで判定する（`MERR`）。
- お手本の骨格＝本人の骨格のうち、測った関節だけを基準の角度まで回したもの（`mGhost`）。
- コードは `sport.js`（motion.js と同じく tools/inject_motion.py で本体に埋め込む）。画面は `sport`・`sres`、操作は `sp…`。動作分析（motion.js）とは別の機能で、名前がぶつからないようにしてある。
- 保存先は `sport_sessions`（gait_sessions と同じ決まり：院ごと、名前・コメントは暗号化、管理側の集計は research_ok の患者さんだけ）。動画は videos バケットの `院ID/記録ID/side.bin`・`front.bin`。
- 院ごとに止めたいときは clinics.settings.motion=false。

## Re:MOVE（運動処方アプリ）

- アプリ: https://ten18ys00-coder.github.io/shisei-app/re-move/ （先生用。患者さんは先生から渡されたリンクで開く）
- お試し版: https://ten18ys00-coder.github.io/shisei-app/re-move/?demo
- 公開ファイルは `re-move/`、ソースは `remove-app/`（`npm run build:web` の結果 `docs/` を `re-move/` にコピー）。姿勢アプリとは別のアプリで、保存先は Supabase の `ex_*` テーブル。
- 姿勢分析・歩行分析の結果画面「おすすめの運動」の下の「Re:MOVEで運動を渡す」（ほさか整骨院のみ）から、チェックした運動を Re:MOVE に提案として送る。姿勢アプリの患者IDでつなぎ、名前は送らない（Re:MOVE では呼び名を使う）。
- 姿勢アプリの表（patients / sessions / gait_sessions）は Re:MOVE から読むだけで、書き換えない。
- 古いGoogle（Apps Script）のURLは「新しいURLに移りました」の案内だけを出すようにした（2026-12-04）。これからは更新してもGoogleドライブへ本体をアップロードしない。
- 使い方ガイド（guide.html）・利用規約（terms.html）・患者さんへの説明と同意書（consent.html、?clinic=院コード で院名入り）も、機能を変えたら合わせて直す。
- 患者さんの同意（2026-12-06）：patients に consent_at（同意を記録した日時）・consent_ver（同意書の版、今は 2026-12-06。動作比較を加えて文言を改めた）・research_ok（名前なしの数値を統計に使ってよいか、既定は true）。research_ok=false の患者さんの記録は、管理側の集計（research_sessions と admin_read の決まり）に入らない。保存では、わかっている時だけ送る（取り込みで上書きして消さないため）。
- バックアップ（2026-12-06）：Edge Function `backup`（x-backup-key ＝ private.backup_state.key）。全テーブルと、前回から増えた写真・動画（暗号化のまま）を zip で返す。Googleドライブの「姿勢分析_バックアップ」に保存できたら `?action=ack&upto=…` を呼ぶ。Supabase側にコピーは置かない（無料プランのまま）。鍵は会話の記録などに書かない。

## 動作分析・追加機能（motion.js / extras.js）
- `motion.js`：動作分析（可動域・重心・動作テスト）。`extras.js`：姿勢の結果に出す「重心の位置」「おすすめの商品」「施術の候補（先生向け）」。
- この2つは、index.html と demo.html の本体スクリプトの中に**自動で埋め込んで**使います（本体のスクリプトは外から中の関数が見えないため）。
- 直すときは `motion.js` / `extras.js` を直してから `python3 tools/inject_motion.py` を実行してください。HTMLの「ここから〜ここまで」の印の間は直接直さないでください（次の実行で上書きされます）。
- 動作分析の記録は `motion_sessions` テーブル、キーフレーム画像は photos バケット（暗号化）に入ります。
- 体重と体の負担（extras.js）：出す院は `WT_CLINICS`（今は hosaka・hissho）。院の設定 `settings.wt=true` で追加、`false` で消せる。
- 外反母趾角（検査 `hv`、項目 `hva`）：足を上から撮った写真に左右3点ずつ（舟状骨 → 第1中足骨頭の内側 → 母趾の内側）を打って角度を出す。出す院は motion.js の `HV_CLINICS`（今は hosaka・hissho）。院の設定 `settings.hv=true` で追加、`false` で消せる。点は記録の `data.hv`、写真は photos バケットの `hv`（暗号化）。
- おすすめ商品は院ごとに `clinics.settings.products` に保存されます（結果画面の「商品の登録・変更」）。未登録の院には出ません（ほさか整骨院とデモは初期の商品リストを使います）。

## 学習機能（learn.js・app_knowledge 表）
- 週1回の予定タスク（Claude）が、論文・公的データ・メーカー情報から提案を集めて `public.app_knowledge` に入れる（status：提案は `pending`、論文は `info`）。
- 管理者（ほさか整骨院）がアプリの「学習」画面で「反映する（approved）／反映しない（rejected）／元に戻す（reverted）」を決める。論文は「読んだ（read）」。
- `approved` の norm・exercise・text は、全院のアプリとお試し版が起動時に読み込んで使う（anon でも approved だけ読める）。product は反映した時に管理者の院の `clinics.settings.products` に入る。
- payload の形（learn.js の okPayload で確かめ、形が違うものは使わない）：
  - norm：`{key:'heelReps', when:{age:'70代', sex:'f'}, set:{good, bad, ref}}`（MS の項目。when は省略可）／`{table:'CS30', sex:'m'|'f', age:20|30|…|80, row:[評価5,4,3,2の下限]}`／`{spec:'posture', key:'<SPECの項目>', set:{good, bad}}`
  - exercise：`{id:'英字', name, purpose, how, dose, for:['MSの項目', …]}`
  - text：`{target:'MXT'|'LOOK', key, text}` または `{target:'MREF', title, text, tests:['rom', …]}`
  - product：`{name, price, note, tags:[TAGSの項目]}`
  - paper：`{authors, journal, year, doi, why}`（title・summary・sources は列に入れる）

## STRUCTA（院内システム）から開く（2027-01-01・試作）
- お試し版（demo.html）だけ：`#st=…`（見本の方の番号・名前・かな・性別・年代）で開くと、その方の登録画面が名前入りで出る。付いていなければ今まで通り。
- 本番（index.html）にはまだ入れていない。入れるときは、URLに名前を入れず、使い捨ての番号で受け渡す（同意のチェックは省かない）。
