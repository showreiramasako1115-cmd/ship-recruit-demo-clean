// ホームページ制作 × SNS運用 提案資料 生成スクリプト
// 実行: node slides/build.js  → slides/HP_SNS_proposal.pptx
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR + "/scripts/apply_theme.js");

const OUT = path.join(__dirname, "HP_SNS_proposal.pptx");
const THEME = {
  name: "Harbor Signal",
  headFontFace: "Yu Gothic",
  bodyFontFace: "Yu Gothic",
  colors: {
    dk1: "14213D", lt1: "FFFFFF", dk2: "0B2545", lt2: "EEF4F7",
    accent1: "0B2545", accent2: "13A89E", accent3: "F2A541",
    accent4: "5C7A99", accent5: "8DA9C4", accent6: "E4572E",
    hlink: "13A89E", folHlink: "5C7A99",
  },
};
const NAVY = "0B2545", TEAL = "13A89E", AMBER = "F2A541", INK = "14213D",
  MUTED = "5C7A99", LIGHT = "EEF4F7", WHITE = "FFFFFF", RED = "E4572E";

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "ホームページ制作 × SNS運用 ご提案";

// ---- layouts ----
pres.defineSlideMaster({
  title: "DARK",
  background: { color: NAVY },
  objects: [],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9, h: 0.7, fontSize: 26, bold: true, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.2, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: MUTED, align: "right" },
});

const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: INK, valign: "top" }, o));
const card = (s, x, y, w, h, fill) =>
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill || LIGHT }, line: { color: fill || LIGHT } });
const circleNum = (s, x, y, n, fill) => {
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.5, h: 0.5, fill: { color: fill || TEAL }, line: { color: fill || TEAL } });
  T(s, String(n), { x, y, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: WHITE, align: "center", valign: "middle" });
};
const content = (title, section) => {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  return s;
};

// ===== 1. 表紙 =====
pres.addSection({ title: "はじめに" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "はじめに" });
  // 波のモチーフ（円の連なり）
  for (let i = 0; i < 6; i++) {
    s.addShape(pres.shapes.OVAL, { x: 6.2 + i * 0.55, y: 4.3 - (i % 2) * 0.25, w: 1.4, h: 1.4, fill: { color: TEAL, transparency: 70 + i * 4 }, line: { color: TEAL, transparency: 100 } });
  }
  T(s, "ご提案", { x: 0.6, y: 1.0, w: 6, h: 0.4, fontSize: 16, color: AMBER, bold: true });
  T(s, "ホームページ制作 × SNS運用で\n「見つけてもらう」から「選ばれる」へ", { x: 0.6, y: 1.5, w: 8.6, h: 1.6, fontSize: 32, bold: true, color: WHITE });
  T(s, "運用実績 ／ 業界事例 ／ 制作・運用プラン ／ スケジュール", { x: 0.6, y: 3.3, w: 8, h: 0.4, fontSize: 14, color: "CADCFC" });
  T(s, "2026年11月29日", { x: 0.6, y: 4.7, w: 4, h: 0.3, fontSize: 12, color: "CADCFC" });
  s.addNotes("本日はホームページ制作とSNS運用をセットでご提案します。結論から言うと、SNSで見つけてもらい、ホームページで信頼してもらい、問い合わせ・応募につなげる一本の導線をつくる、という提案です。");
}

// ===== 2. 結論 =====
{
  const s = content("結論：SNSは入口、ホームページは受け皿", "はじめに");
  const steps = [
    ["SNS", "知ってもらう", "短尺動画・日常の発信で\n接点をつくる", TEAL],
    ["ホームページ", "信頼してもらう", "実績・料金・人を見せて\n不安を消す", NAVY],
    ["問い合わせ・応募", "行動してもらう", "フォーム・LINEで\n迷わず連絡できる", AMBER],
  ];
  steps.forEach(([h, sub, body, col], i) => {
    const x = 0.5 + i * 3.1;
    card(s, x, 1.4, 2.8, 2.9, LIGHT);
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 1.65, w: 0.7, h: 0.7, fill: { color: col }, line: { color: col } });
    T(s, String(i + 1), { x: x + 0.25, y: 1.65, w: 0.7, h: 0.7, fontSize: 22, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, h, { x: x + 0.25, y: 2.5, w: 2.4, h: 0.4, fontSize: 18, bold: true });
    T(s, sub, { x: x + 0.25, y: 2.9, w: 2.4, h: 0.35, fontSize: 14, bold: true, color: col === AMBER ? "B9770E" : col });
    T(s, body, { x: x + 0.25, y: 3.35, w: 2.4, h: 0.8, fontSize: 13, color: MUTED });
    if (i < 2) s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: x + 2.85, y: 2.7, w: 0.2, h: 0.3, rotate: 90, fill: { color: MUTED }, line: { color: MUTED } });
  });
  T(s, "どちらか片方だけでは成果が出にくい ── だから「セット」でつくる", { x: 0.5, y: 4.55, w: 9, h: 0.4, fontSize: 16, bold: true, color: NAVY });
  s.addNotes("SNSだけでは問い合わせに結びつきにくく、ホームページだけでは見つけてもらえない。両方を一本の導線としてつなげるのがポイントです。");
}

// ===== 3. よくある課題 =====
pres.addSection({ title: "実績と調査" });
{
  const s = content("よくある課題：発信しているのに成果につながらない", "実績と調査");
  const items = [
    ["ホームページが古い・スマホで見づらい", "SNSから来た人がすぐ離脱してしまう"],
    ["SNSの投稿が不定期・ネタ切れ", "フォロワーが増えず、更新が止まる"],
    ["SNSとホームページがつながっていない", "見た人が「どこから連絡するの？」で止まる"],
    ["成果を数字で見ていない", "フォロワー数だけで判断し、改善できない"],
  ];
  items.forEach(([h, b], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 4.6, y = 1.35 + row * 1.75;
    card(s, x, y, 4.4, 1.5, LIGHT);
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.3, w: 0.5, h: 0.5, fill: { color: RED }, line: { color: RED } });
    T(s, "!", { x: x + 0.25, y: y + 0.3, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, h, { x: x + 0.95, y: y + 0.25, w: 3.3, h: 0.6, fontSize: 15, bold: true, valign: "middle" });
    T(s, b, { x: x + 0.95, y: y + 0.9, w: 3.3, h: 0.45, fontSize: 13, color: MUTED });
  });
}

// ===== 4. 実績：村上忍者 =====
{
  const s = content("運用実績：村上忍者（CrewBridge 船員採用支援）", "実績と調査");
  T(s, "Instagram @murakami_ninnzya ／ 船会社を動画で探せる採用サービス", { x: 0.5, y: 1.0, w: 9, h: 0.3, fontSize: 13, color: MUTED });
  const stats = [
    ["63.7万", "過去30日の閲覧数"],
    ["127万", "1本の最高再生数"],
    ["7,974", "フォロワー"],
    ["224", "投稿数"],
  ];
  stats.forEach(([big, label], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 2.2, y = 1.5 + row * 1.7;
    card(s, x, y, 2.0, 1.5, i === 0 ? NAVY : LIGHT);
    T(s, big, { x: x + 0.15, y: y + 0.2, w: 1.75, h: 0.7, fontSize: 30, bold: true, color: i === 0 ? WHITE : TEAL });
    T(s, label, { x: x + 0.15, y: y + 0.95, w: 1.75, h: 0.35, fontSize: 12, color: i === 0 ? "CADCFC" : MUTED });
  });
  s.addChart(pres.charts.BAR, [{ name: "再生数（万回）", labels: ["案件05", "案件12", "固定③"], values: [127, 89, 61.2] }], {
    x: 5.0, y: 1.4, w: 4.5, h: 3.4, barDir: "bar",
    showTitle: true, title: "固定投稿リールの再生数（万回）", titleFontSize: 13, titleColor: INK, titleFontFace: "+mn-lt",
    chartColors: [TEAL], showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: INK, dataLabelFontFace: "+mn-lt", dataLabelFormatCode: "0.#",
    catAxisLabelColor: MUTED, catAxisLabelFontSize: 12, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, catAxisOrientation: "maxMin",
  });
  T(s, "出典：Instagramインサイト（2026年11月29日時点）", { x: 0.5, y: 5.0, w: 8, h: 0.3, fontSize: 10, color: MUTED });
  s.addNotes("自分で運用している村上忍者のアカウントです。船員採用支援のCrewBridgeとして発信していて、過去30日で63.7万回見られています。固定しているリールは127万回、89万回、61.2万回再生されています。フォロワー数より、どれだけ見られているかを見てください。");
}

// ===== 4b. 伸びている理由と運用アカウント =====
{
  const s = content("なぜ伸びたのか：村上忍者の発信の型", "実績と調査");
  const pts = [
    ["一言で止める", "「吊り荷の下に、手。」「3秒後……この目は、」冒頭の短い一言でスクロールを止める"],
    ["シリーズ化", "「案件05」「案件12」と番号を付け、続きを見たくなる型にする"],
    ["リアル × 3Dキャラ", "船内の実写と3Dキャラを組み合わせ、怖い場面も見やすく伝える"],
    ["HPへ誘導", "プロフィールのリンクで、船会社の掲載ページ（HP）へ誘導"],
  ];
  pts.forEach(([h, b], i) => {
    const y = 1.3 + i * 0.85;
    circleNum(s, 0.5, y + 0.1, i + 1, TEAL);
    T(s, h, { x: 1.2, y, w: 2.4, h: 0.7, fontSize: 15, bold: true, valign: "middle" });
    T(s, b, { x: 3.5, y, w: 3.0, h: 0.7, fontSize: 12, color: MUTED, valign: "middle" });
  });
  card(s, 6.8, 1.3, 2.7, 3.5, LIGHT);
  T(s, "運用中のアカウント", { x: 7.0, y: 1.45, w: 2.4, h: 0.35, fontSize: 14, bold: true, color: NAVY });
  const accts = ["murakami_ninnzya", "murakami.ninnzya", "Threads 村上忍者", "kumamoto.bukken.labo", "amasan_toba"];
  accts.forEach((a, i) => {
    const y = 1.95 + i * 0.52;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.0, y, w: 2.3, h: 0.42, rectRadius: 0.06, fill: { color: WHITE }, line: { color: "D5E0E8" } });
    T(s, a, { x: 7.1, y, w: 2.15, h: 0.42, fontSize: 11, valign: "middle" });
  });
  T(s, "この型を、御社のSNSとホームページにそのまま使います", { x: 0.5, y: 4.75, w: 6.2, h: 0.4, fontSize: 14, bold: true, color: NAVY });
}

// ===== 5. 参考アカウント調査（業界事例） =====
{
  const s = content("参考：同じ業界の他アカウント事例", "実績と調査");
  const cases = [
    ["東幸海運（神戸）", "YouTube", "1万人+", "登録者／総再生300万回", "船上の日常を160本以上公開。学校や就職機関の資料映像にも使われる"],
    ["日本船主協会", "TikTok", "2025.11", "公式アカウント開設", "YouTube・X・Instagramに加え、若年層との接点を強化"],
    ["STU48 × 内航海運", "YouTube", "コラボ", "アイドルが乗船体験", "日本内航海運組合総連合会と連携し、船員の魅力を発信"],
  ];
  cases.forEach(([name, media, big, bigLabel, body], i) => {
    const x = 0.5 + i * 3.1;
    card(s, x, 1.3, 2.8, 3.2, LIGHT);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: 1.5, w: 1.1, h: 0.32, rectRadius: 0.08, fill: { color: NAVY }, line: { color: NAVY } });
    T(s, media, { x: x + 0.25, y: 1.5, w: 1.1, h: 0.32, fontSize: 11, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, name, { x: x + 0.25, y: 1.95, w: 2.4, h: 0.35, fontSize: 15, bold: true });
    T(s, big, { x: x + 0.25, y: 2.35, w: 2.4, h: 0.65, fontSize: 30, bold: true, color: TEAL });
    T(s, bigLabel, { x: x + 0.25, y: 3.0, w: 2.4, h: 0.3, fontSize: 12, color: MUTED });
    T(s, body, { x: x + 0.25, y: 3.4, w: 2.35, h: 1.3, fontSize: 12 });
  });
  T(s, "出典：LOGISTICS TODAY、マイナビニュース、各社公開情報", { x: 0.5, y: 4.75, w: 8, h: 0.3, fontSize: 10, color: MUTED });
  s.addNotes("同じ業界でも、日常をそのまま見せる動画が採用や認知に効いています。特に東幸海運は登録者1万人、総再生300万回で、学校の授業の資料にも使われています。");
}

// ===== 6. 調査から分かったこと =====
{
  const s = content("実績と調査から分かった「伸びる」共通点", "実績と調査");
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: 1.5, w: 2.8, h: 2.8, fill: { color: NAVY }, line: { color: NAVY } });
  T(s, "リアルな\n日常 ×\nキャラ", { x: 0.6, y: 1.5, w: 2.8, h: 2.8, fontSize: 24, bold: true, color: WHITE, align: "center", valign: "middle" });
  const pts = [
    ["飾らない日常を見せる", "職場・人・1日の流れが一番見られる"],
    ["顔とキャラを立てる", "「この人の投稿」と覚えてもらえる"],
    ["型を決めて続ける", "シリーズ化で毎週出せる仕組みに"],
    ["最後は必ずHPへ", "プロフ・固定投稿からHPへ誘導"],
  ];
  pts.forEach(([h, b], i) => {
    const y = 1.3 + i * 0.85;
    card(s, 3.9, y, 5.6, 0.7, LIGHT);
    T(s, h, { x: 4.15, y, w: 2.4, h: 0.7, fontSize: 15, bold: true, valign: "middle" });
    T(s, b, { x: 6.5, y, w: 2.9, h: 0.7, fontSize: 12, color: MUTED, valign: "middle" });
  });
}

// ===== 7. ホームページ制作 =====
pres.addSection({ title: "ご提案内容" });
{
  const s = content("ご提案①：ホームページ制作", "ご提案内容");
  // 左：ページ構成
  card(s, 0.5, 1.3, 4.3, 3.7, LIGHT);
  T(s, "ページ構成（例）", { x: 0.75, y: 1.45, w: 3.8, h: 0.35, fontSize: 16, bold: true, color: NAVY });
  const pages = ["トップ（動画で第一印象）", "サービス・事業紹介", "実績・お客様の声", "スタッフ紹介・1日の流れ", "料金・よくある質問", "お問い合わせ／LINE"];
  pages.forEach((p, i) => {
    const y = 1.95 + i * 0.5;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.75, y, w: 3.8, h: 0.4, rectRadius: 0.06, fill: { color: WHITE }, line: { color: "D5E0E8" } });
    T(s, p, { x: 0.9, y, w: 3.6, h: 0.4, fontSize: 13, valign: "middle" });
  });
  // 右：こだわり
  T(s, "つくりのポイント", { x: 5.2, y: 1.4, w: 4.3, h: 0.35, fontSize: 16, bold: true, color: NAVY });
  const pts = [
    ["スマホ最優先", "SNSから来る人の大半はスマホ"],
    ["SNS動画を埋め込み", "投稿がそのままHPの中身になる"],
    ["連絡まで3タップ", "ボタン固定・LINE連携で迷わせない"],
    ["自社で更新できる", "お知らせ・実績を簡単に追加"],
  ];
  pts.forEach(([h, b], i) => {
    const y = 1.9 + i * 0.78;
    circleNum(s, 5.2, y, i + 1, NAVY);
    T(s, h, { x: 5.85, y: y - 0.02, w: 3.7, h: 0.3, fontSize: 14, bold: true });
    T(s, b, { x: 5.85, y: y + 0.28, w: 3.7, h: 0.3, fontSize: 12, color: MUTED });
  });
}

// ===== 8. SNS運用 =====
{
  const s = content("ご提案②：SNS運用", "ご提案内容");
  const media = [
    ["Instagram", "リール＋ストーリーズ", "週3本", "雰囲気・人柄を見せる"],
    ["TikTok", "短尺動画", "週3本", "若年層への認知拡大"],
    ["YouTube", "ショート＋長尺", "月2本", "詳しく知りたい人向け"],
  ];
  const head = ["媒体", "フォーマット", "頻度", "役割"].map((t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontSize: 13 } }));
  s.addTable([head, ...media.map((r) => r.map((t, j) => ({ text: t, options: { fontSize: 13, bold: j === 0, color: j === 2 ? TEAL : INK } })))],
    { x: 0.5, y: 1.3, w: 9, colW: [1.8, 2.4, 1.4, 3.4], rowH: 0.45, border: { type: "solid", color: "D5E0E8", pt: 0.75 }, fill: { color: WHITE }, valign: "middle" });
  T(s, "毎月の運用サイクル", { x: 0.5, y: 3.3, w: 4, h: 0.35, fontSize: 16, bold: true, color: NAVY });
  const cyc = ["企画", "撮影", "編集・投稿", "分析", "改善"];
  cyc.forEach((c, i) => {
    const x = 0.5 + i * 1.85;
    card(s, x, 3.8, 1.55, 0.7, i === 3 ? AMBER : LIGHT);
    T(s, c, { x, y: 3.8, w: 1.55, h: 0.7, fontSize: 14, bold: true, align: "center", valign: "middle" });
    if (i < 4) s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: x + 1.6, y: 4.0, w: 0.18, h: 0.28, rotate: 90, fill: { color: MUTED }, line: { color: MUTED } });
  });
  T(s, "※ 頻度は目安。ご予算・撮影体制に合わせて調整します", { x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 11, color: MUTED });
}

// ===== 9. KPI =====
{
  const s = content("成果の測り方：フォロワー数より「行動」を見る", "ご提案内容");
  const kpis = [
    ["見られた", "再生数・リーチ", MUTED],
    ["興味を持った", "プロフィール→HPクリック数", TEAL],
    ["行動した", "問い合わせ・応募件数", AMBER],
  ];
  kpis.forEach(([h, b, col], i) => {
    const w = 8.6 - i * 1.6, x = 0.7 + i * 0.8, y = 1.35 + i * 1.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.85, rectRadius: 0.1, fill: { color: col }, line: { color: col } });
    T(s, h, { x: x + 0.3, y, w: 2.2, h: 0.85, fontSize: 18, bold: true, color: i === 2 ? INK : WHITE, valign: "middle" });
    T(s, b, { x: x + 2.5, y, w: w - 2.8, h: 0.85, fontSize: 14, color: i === 2 ? INK : WHITE, valign: "middle" });
  });
  T(s, "毎月レポートで3段階の数字を共有し、次月の企画に反映します", { x: 0.5, y: 4.65, w: 9, h: 0.35, fontSize: 14, bold: true, color: NAVY });
}

// ===== 10. 費用の目安 =====
{
  const s = content("費用の目安（一般的な相場）", "ご提案内容");
  const blocks = [
    ["ホームページ制作", "10万〜20万円", "〜5ページ程度の場合", "制作会社・内容により変動"],
    ["SNS運用代行", "月10万〜50万円", "月額・最低3〜6か月が一般的", "10万円以下は簡易運用が中心"],
  ];
  blocks.forEach(([h, big, sub, note], i) => {
    const x = 0.5 + i * 4.6;
    card(s, x, 1.3, 4.4, 2.9, LIGHT);
    T(s, h, { x: x + 0.3, y: 1.5, w: 3.8, h: 0.4, fontSize: 17, bold: true, color: NAVY });
    T(s, big, { x: x + 0.3, y: 2.05, w: 3.9, h: 0.8, fontSize: 32, bold: true, color: TEAL });
    T(s, sub, { x: x + 0.3, y: 2.95, w: 3.8, h: 0.35, fontSize: 14 });
    T(s, note, { x: x + 0.3, y: 3.4, w: 3.8, h: 0.35, fontSize: 12, color: MUTED });
  });
  T(s, "セットでのお見積りは、ページ数・投稿本数を決めたうえでご提示します", { x: 0.5, y: 4.45, w: 9, h: 0.35, fontSize: 14, bold: true, color: NAVY });
  T(s, "出典：ランサーズ掲載プラン例、アイミツ「SNS運用代行の費用相場」", { x: 0.5, y: 4.75, w: 8, h: 0.3, fontSize: 10, color: MUTED });
}

// ===== 11. スケジュール =====
pres.addSection({ title: "進め方" });
{
  const s = content("スケジュール（目安）", "進め方");
  const phases = [
    ["1か月目", "ヒアリング・設計", "目的・ターゲット・参考アカウント整理", NAVY],
    ["2か月目", "HP制作・撮影", "デザイン・原稿・SNS用素材の撮影", TEAL],
    ["3か月目", "公開・運用開始", "HP公開、SNS投稿スタート", AMBER],
    ["4か月目〜", "分析・改善", "月次レポートで改善を回す", MUTED],
  ];
  s.addShape(pres.shapes.LINE, { x: 0.8, y: 2.05, w: 8.4, h: 0, line: { color: "D5E0E8", width: 3 } });
  phases.forEach(([m, h, b, col], i) => {
    const x = 0.5 + i * 2.3;
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 1.8, w: 0.5, h: 0.5, fill: { color: col }, line: { color: WHITE, width: 2 } });
    T(s, m, { x, y: 1.3, w: 2.1, h: 0.35, fontSize: 13, bold: true, color: MUTED });
    card(s, x, 2.6, 2.1, 2.1, LIGHT);
    T(s, h, { x: x + 0.2, y: 2.8, w: 1.8, h: 0.6, fontSize: 15, bold: true });
    T(s, b, { x: x + 0.2, y: 3.45, w: 1.75, h: 1.1, fontSize: 12, color: MUTED });
  });
}

// ===== 12. 次のステップ =====
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "進め方" });
  T(s, "次のステップ", { x: 0.6, y: 0.6, w: 8, h: 0.6, fontSize: 30, bold: true, color: WHITE });
  const steps = [
    "目的とターゲット（誰に・何をしてほしいか）を決める",
    "村上忍者の型をもとに、発信内容を一緒に決める",
    "ページ数・投稿本数を決めて、お見積りをご提示",
  ];
  steps.forEach((t, i) => {
    const y = 1.6 + i * 0.95;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.6, h: 0.6, fill: { color: AMBER }, line: { color: AMBER } });
    T(s, String(i + 1), { x: 0.6, y, w: 0.6, h: 0.6, fontSize: 20, bold: true, color: NAVY, align: "center", valign: "middle" });
    T(s, t, { x: 1.45, y, w: 7.8, h: 0.6, fontSize: 18, color: WHITE, valign: "middle" });
  });
  T(s, "ご清聴ありがとうございました", { x: 0.6, y: 4.6, w: 8, h: 0.4, fontSize: 14, color: "CADCFC" });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
