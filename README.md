# ブッタちゃん

**心の声を、踊りに。** 日本語のひとことを端末内で分類し、対応する真言とブタのダンスを再生するWebアプリです。ビルドやAPIキーの設定は不要です。

## Windowsで開く

1. エクスプローラーで、このREADMEと `index.html` があるフォルダーを開きます。
2. アドレス欄に `powershell` と入力して Enter を押します。
3. 次のコマンドを実行し、ウィンドウを開いたままにします。停止は Ctrl+C です。

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

4. PCのChromeで [ローカル版](http://127.0.0.1:8000/) を開きます。Pythonが使えないときは、`index.html` をChromeで開くだけでも文字入力・分類・再生を試せます。
5. 「今日はちょっと疲れた」と入力して「真言に変換して再生」を押します。「疲労」「薬師如来」が表示され、鈴と仮音声が流れます。「停止」で音と踊りが止まり、「再生」で最初から聴けます。

## GitHub Pagesで公開する

1. GitHubに新しい公開リポジトリ `butta-chan` を作ります。
2. **Add file → Upload files** から `index.html`、`style.css`、`mantras.js`、`app.js` と `assets` フォルダーをアップロードし、コミットします。リポジトリの一番上に `index.html` があり、`assets/audio/` に5本のMP3が並ぶ構成です。
3. **Settings → Pages → Deploy from a branch** を選び、アップロード先のブランチ（通常は `main`）と **/(root)** を指定して **Save** を押します。
4. デプロイ完了後にPages設定画面の **Visit site** を開きます。そこに表示されるHTTPSのURLをPixelでも使います。[GitHub公式ガイド](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Pixel 9aでの動作確認

1. ChromeでPagesのHTTPSアドレスを開きます。まず本体スピーカーで「明日が不安」と入力して再生し、「不安」「文殊菩薩」、音声、ダンスを確認します。
2. 「停止」して音と踊りが止まること、「再生」で再び動くことを確認します。
3. 「入力と結果を消去」を押し、マイクの上の説明を読みます。マイクをタップして使用を許可し、「今日は疲れた」と話します。文字起こしを確認・編集して再生します。マイクの拒否時は画面の案内に従って文字入力で続けられます。
4. PixelのBluetooth設定でブタ型スピーカーを接続し、メディアの出力先に選んで再生します。実物のダンスは、スピーカー側の音反応機能・音量・動作モードに依存します。

## 分類と真言

入力は最大300文字。キーワードの種類が最も多く一致したカテゴリを採用し、同点時は次表の先頭から選びます。該当語がなければ「ひとこと」として聖観音菩薩の真言を選びます。この対応は本作で選んだ演出です。

| カテゴリ | 入力例 | 尊格 | 選定の手がかり |
| --- | --- | --- | --- |
| 金銭 | 家賃が心配 | 毘沙門天 | 財宝福徳 |
| 怒り | イライラする | 不動明王 | 煩悩を焼き払う姿 |
| 疲労 | へとへとだ | 薬師如来 | 心身の安らぎ |
| 不安 | 明日が不安 | 文殊菩薩 | 智慧 |
| 願い | 合格できますように | 聖観音菩薩 | 衆生の声に応じる慈悲 |

文言は寺院・霊場が掲載する仏教の真言を参照し、画面ではひらがなにしています。読みには伝承による違いがあります。[大日寺『初めての歩き遍路』](https://dainichiji-temple.com/pdf/arukikata.pdf) ／ [さぬき三十三観音霊場「ご本尊・ご真言」](https://www.sanuki33.jp/shingon/)

尊格の説明には寺院の案内を参照しました。[東方山安養寺「境内ご案内」](https://www.anyouji.org/about/precincts/) ／ [朝護孫子寺「ご本尊 毘沙門天王」](https://www.sigisan.or.jp/hondo/)

## 音源を差し替える

現在の5本のMP3は、このデモ用に生成した鈴の音と日本語の合成読み上げです。正式な読誦や節回しは未確認で、プレイヤーには「仮音声・合成読み上げ」と表示します。

1. 公開許諾を得た録音を `assets/audio/` に置きます。
2. `mantras.js` で該当する尊格の `audio` にファイルの相対パスを、`audioLabel` に録音名やクレジットを設定します。
3. 必要なクレジットと録音の説明を、`index.html` の「真言と音源について」に反映します。

## プライバシー

文字入力、分類、選曲はブラウザ内だけで完結します。アプリ独自のサーバー、解析ツール、入力履歴、録音保存機能はありません。MP3に含まれる声は事前生成した真言だけです。

マイク入力は日本語のWeb Speech APIを使います。環境によりChromeが音声をブラウザ提供元の認識サービスへ送ることがあります。非対応環境、権限拒否、認識エラー時は文字入力を使えます。[MDNの音声認識の説明](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

個人情報・パスワード・業務上の機密は、文字と音声のどちらでも入力を避けてください。「入力と結果を消去」は認識を中断し、音とダンスを止め、画面上の文章と選曲結果を消去します。認識サービス側の記録や端末のキーボードの学習履歴はアプリの管理外です。また、PagesへのアクセスではIPアドレスが記録されます。再生時に取得するMP3のファイル名から、選ばれた尊格を推測できる場合があります。[GitHub Pagesのデータ収集について](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)

## 配信時の保護

公開サイトはGitHub Pagesの「Enforce HTTPS」を使用しています。HTMLの先頭に置いたコンテンツセキュリティポリシー（CSP）は、フォーム送信、ページ内へのフレーム・プラグインの読み込み、ベースURLの変更、HTML属性に書かれたイベント処理を禁止します。外部リンクを開く際は参照元を送りません。

GitHub.comのPagesでは任意のHTTP応答ヘッダーを設定できません。HTMLのCSPは、別サイトによるこのページの埋め込みを制限する `frame-ancestors` に対応していません。`Permissions-Policy` や `X-Content-Type-Options` も配信側の設定が必要です。[Pagesのヘッダーに関するGitHubの回答](https://github.com/orgs/community/discussions/54257) ／ [CSPの仕様](https://www.w3.org/TR/CSP3/#meta-element)
