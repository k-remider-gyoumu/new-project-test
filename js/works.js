// 制作物のデータ。ここを書き換えると一覧とタグのボタンに反映されます。
// url は省略できます（省略するとリンクなしで表示されます）。
export const works = [
  {
    title: "Git クイズ",
    year: 2026,
    description:
      "Git の用語やコマンド、困ったときの対処を学べるクイズです。学習の記録はブラウザに保存されます。問題データの誤りは GitHub Actions で自動チェックしています。",
    tags: ["Web サイト", "GitHub Actions"],
    url: "https://github.com/k-remider-gyoumu/my-first-site/blob/main/quiz.html",
  },
  {
    title: "AWS 構成の自動デプロイ",
    year: 2026,
    description:
      "S3 の設定を CloudFormation で管理し、変更内容の確認から承認後の反映までを自動化しました。実際の設定とのずれも毎朝確認します。",
    tags: ["AWS", "GitHub Actions"],
    url: "https://github.com/k-remider-gyoumu/aws-practice",
  },
  {
    title: "はじめての自己紹介サイト",
    year: 2026,
    description:
      "HTML と CSS で作った、最初のサイトです。平日の朝にページの応答を確かめる死活監視も付けました。",
    tags: ["Web サイト", "GitHub Actions"],
    url: "https://github.com/k-remider-gyoumu/my-first-site",
  },
];
