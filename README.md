# new-project-test

制作物をタグで絞り込めるポートフォリオサイトです。HTML・CSS・JavaScript だけで動き、ビルドも追加ライブラリも不要です。

## 実行

Python 3 が必要です。

```bash
npm start
```

http://localhost:8000 を開きます。JavaScript モジュールを使っているため、`index.html` を直接開くと一覧が表示されません。

## テスト

Node.js 22 以降が必要です。

```bash
npm test
```

## 内容の書き換え

- 名前、紹介文、連絡先: `index.html`
- 制作物: `js/works.js`
- 色とレイアウト: `css/style.css`
- 最初の画面の幕: `js/curtain.js`
- 金屏風の背景: `js/screen.js`

書体は Google Fonts から読み込みます。読み込めない場合は端末の書体で表示されます。
