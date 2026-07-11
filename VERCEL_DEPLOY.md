# Vercelで公開する手順

## 1. 先に確認

このアプリは営業提案用デモです。
公開前に、画面上部に以下の注意書きを表示しています。

```txt
※このページは営業提案用のデモです。掲載会社・条件・画像は架空のサンプルです。
```

## 2. Vercelで公開

1. Vercelにログインします。
2. `Add New...` から `Project` を選びます。
3. このプロジェクトをインポートします。
4. Build Command が `pnpm run build` になっていることを確認します。
5. Output Directory が `out` になっていることを確認します。
6. `Deploy` を押します。

## 3. 公開後

公開URLはこのような形になります。

```txt
https://your-project-name.vercel.app
```

このURLなら、スマホでも、インスタDMの相手でも見ることができます。

## 4. Supabaseを使う場合

管理画面やクリック計測を本番で使う場合は、Vercelの Environment Variables に以下を設定します。

```txt
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

まず営業デモとして見せるだけなら、未設定でもサンプル表示は動きます。
