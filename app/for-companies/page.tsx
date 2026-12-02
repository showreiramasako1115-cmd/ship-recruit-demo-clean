import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clapperboard,
  Instagram,
  MessageCircle,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { SectionHeader } from "@/components/SectionHeader";

// 料金・連絡先はここを書き換えるだけで反映されます
const contactInstagramUrl = "https://www.instagram.com/amasan_toba/";
const contactInstagramHandle = "@amasan_toba";

const problems = [
  ["求人票だけでは応募が来ない", "若い人は「船の中の生活」が見えない会社には応募しません。"],
  ["動画を作る人も時間もない", "制作会社に頼むと1本30万〜100万円。社内で作る余裕もない。"],
  ["インスタを始めても続かない", "投稿ネタ・撮影・編集が止まり、アカウントが放置に。"],
];

const offers = [
  {
    icon: Clapperboard,
    title: "採用ショート動画",
    body: "船内生活・1日の流れ・先輩の本音など、応募前の不安に答える15〜60秒の縦型動画を制作。",
  },
  {
    icon: Users,
    title: "動画カタログに掲載",
    body: "このアプリに会社ページを作成。条件（休暇・個室・未経験OKなど）で求職者に見つけてもらえます。",
  },
  {
    icon: Instagram,
    title: "インスタ運用もおまかせ",
    body: "作った動画をそのままリール投稿。累計1,100万回再生以上のSNS運用ノウハウで発信します。",
  },
  {
    icon: BarChart3,
    title: "反応を毎月レポート",
    body: "動画再生・インスタ・応募ページのクリック数を会社ごとに計測し、月1回お知らせします。",
  },
];

const plans = [
  {
    name: "お試しプラン",
    price: "初回 5万円",
    note: "まずは1本で反応を見たい会社様へ",
    items: ["採用ショート動画 1本", "カタログ掲載 3か月", "クリック数レポート"],
    highlight: false,
  },
  {
    name: "採用スタートプラン",
    price: "初期 15万円 ＋ 月額 3万円",
    note: "いちばん選ばれる想定のプラン",
    items: [
      "採用ショート動画 3本（初期）",
      "毎月 動画2本 追加制作",
      "カタログ掲載・会社ページ作成",
      "インスタ投稿代行（月4回）",
      "月1回 反応レポート",
    ],
    highlight: true,
  },
  {
    name: "しっかり採用プラン",
    price: "初期 30万円 ＋ 月額 6万円",
    note: "採用ページ（ホームページ）もまとめて整えたい会社様へ",
    items: [
      "スタートプランの内容すべて",
      "採用専用ホームページ制作",
      "毎月 動画4本 追加制作",
      "インスタ投稿代行（月8回）",
    ],
    highlight: false,
  },
];

const steps = [
  ["インスタDMで相談", "会社名と「採用動画の件」と送るだけでOK。"],
  ["30分のオンライン打ち合わせ", "募集職種・船の種類・伝えたい魅力をお聞きします。"],
  ["撮影 or 写真素材のご提供", "船内や作業の写真・短い動画をいただければAIで動画化も可能。"],
  ["2週間ほどで動画納品・掲載", "修正にも対応。公開後は毎月の反応をレポートします。"],
];

export default function ForCompaniesPage() {
  return (
    <AppShell>
      <Header />

      <section className="px-4 pb-6 pt-4">
        <div className="relative overflow-hidden rounded-lg bg-navy-900 text-white">
          <div className="absolute inset-0">
            <Image
              alt="港で作業する船"
              className="object-cover opacity-50"
              fill
              priority
              sizes="430px"
              src="/ships/port-crane.jpg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/70 to-navy-900/20" />
          </div>
          <div className="relative px-5 pb-6 pt-6">
            <p className="inline-flex rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold backdrop-blur">
              船会社の採用ご担当者さまへ
            </p>
            <h1 className="mt-5 text-3xl font-black leading-[1.15]">
              若手船員の応募は、
              <br />
              動画で増やせる。
            </h1>
            <p className="mt-4 text-sm font-bold leading-7 text-white/88">
              内航船員の約4割が50歳以上。船員の求人倍率は陸上の数倍です。
              「船の中のリアル」を動画で見せて、応募の不安をなくしませんか。
            </p>
            <a
              className="mt-6 flex h-12 items-center justify-center gap-2 rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
              href={contactInstagramUrl}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle className="h-4 w-4" />
              インスタDMで無料相談
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Problem" title="こんなお悩みありませんか" />
        <div className="mt-4 space-y-3">
          {problems.map(([title, body]) => (
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" key={title}>
              <h3 className="text-sm font-black text-navy-900">{title}</h3>
              <p className="mt-1 text-xs font-bold leading-5 text-slate-500">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Service" title="動画づくりから発信まで、まるごと" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          {offers.map(({ icon: Icon, title, body }) => (
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm" key={title}>
              <Icon className="h-5 w-5 text-signal-amber" />
              <h3 className="mt-3 text-sm font-black text-navy-900">{title}</h3>
              <p className="mt-1 text-xs font-bold leading-5 text-slate-500">{body}</p>
            </div>
          ))}
        </div>
        <Link
          className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-black text-navy-900"
          href="/companies/setouchi-blue-line"
        >
          掲載イメージを見る
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Price" title="料金プラン（税別）" />
        <div className="mt-4 space-y-3">
          {plans.map((plan) => (
            <div
              className={`rounded-lg p-4 shadow-sm ${
                plan.highlight
                  ? "border-2 border-signal-amber bg-navy-50"
                  : "border border-slate-200 bg-white"
              }`}
              key={plan.name}
            >
              {plan.highlight ? (
                <p className="mb-2 inline-flex rounded-full bg-signal-yellow px-2 py-0.5 text-[11px] font-black text-navy-900">
                  おすすめ
                </p>
              ) : null}
              <h3 className="text-base font-black text-navy-900">{plan.name}</h3>
              <p className="mt-1 text-lg font-black text-sea-600">{plan.price}</p>
              <p className="mt-1 text-xs font-bold text-slate-500">{plan.note}</p>
              <ul className="mt-3 space-y-1.5">
                {plan.items.map((item) => (
                  <li className="flex items-start gap-2 text-xs font-bold text-navy-900" key={item}>
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sea-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] font-bold leading-5 text-slate-500">
          ※ 一般的な採用動画の制作費は1本30万〜100万円程度と言われています。AIを活用することで、撮影の手間と費用をおさえています。
        </p>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Flow" title="ご依頼の流れ" />
        <ol className="mt-4 space-y-3">
          {steps.map(([title, body], index) => (
            <li className="flex gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm" key={title}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-black text-signal-yellow">
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-black text-navy-900">{title}</h3>
                <p className="mt-1 text-xs font-bold leading-5 text-slate-500">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 py-5">
        <div className="rounded-lg bg-navy-900 p-5 text-white">
          <h2 className="text-lg font-black">まずは1本、試してみませんか</h2>
          <p className="mt-2 text-xs font-bold leading-6 text-white/80">
            三重県鳥羽市から、AI動画とホームページでお店・会社の魅力を発信しています。
            インスタ {contactInstagramHandle} へお気軽にDMください。
          </p>
          <a
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
            href={contactInstagramUrl}
            rel="noreferrer"
            target="_blank"
          >
            <Instagram className="h-4 w-4" />
            {contactInstagramHandle} にDMする
          </a>
        </div>
      </section>
    </AppShell>
  );
}
