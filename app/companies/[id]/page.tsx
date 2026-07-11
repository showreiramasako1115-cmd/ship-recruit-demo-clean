import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  MapPin,
  Play,
  Ship,
  Sparkles,
  UserRoundCheck,
  Wifi,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { SectionHeader } from "@/components/SectionHeader";
import {
  ApplicationTrackedButton,
  InstagramTrackedLink,
  VideoPlayButton,
} from "@/components/TrackedActions";
import { demoCompanies, getCompanyById, type Company } from "@/lib/companies";

export function generateStaticParams() {
  return demoCompanies.map((company) => ({ id: company.id }));
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const company = await getCompanyById(id);

  if (!company) {
    notFound();
  }

  const prVideo = company.videos[0];
  const dayVideo =
    company.videos.find((video) => video.topic === "1日の流れ") ?? prVideo;
  const onboardVideo =
    company.videos.find((video) => video.topic === "船内生活") ?? prVideo;
  const instagramUrl =
    company.instagramUrl ||
    `https://example.com/instagram/${company.instagramHandle.replace("@", "")}`;

  return (
    <AppShell>
      <Header />

      <section className="relative bg-navy-900 text-white">
        <div className="relative h-[430px] overflow-hidden">
          <Image
            alt={`${company.name}の採用PR動画`}
            className="object-cover opacity-80"
            fill
            priority
            sizes="430px"
            src={company.image}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/58 to-navy-900/10" />
          <Link
            className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/92 text-navy-900"
            href="/companies"
            title="戻る"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-signal-yellow px-3 py-1.5 text-xs font-black text-navy-900">
              <Play className="h-4 w-4 fill-current" />
              採用PR動画
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight">
              {company.name}
            </h1>
            <p className="mt-2 text-sm font-bold leading-6 text-white/88">
              {company.tagline}
            </p>
            <div className="mt-4 rounded-lg bg-white/12 p-3 backdrop-blur">
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-signal-yellow">
                Now Playing
              </p>
              <p className="mt-1 text-sm font-black leading-snug">
                {prVideo.title}
              </p>
              <p className="mt-1 text-xs font-bold text-white/72">
                {prVideo.duration} / {company.videoCount}本の動画あり
              </p>
              <div className="mt-3">
                <VideoPlayButton
                  companyId={company.id}
                  label={prVideo.title}
                  url={prVideo.url}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Features" title="会社の特徴3つ" />
        <div className="mt-4 grid gap-3">
          {getFeatureCards(company).map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                key={feature.title}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-signal-yellow/25 text-navy-900">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-black text-navy-900">
                    {feature.title}
                  </h2>
                  <p className="mt-1 text-sm font-bold leading-6 text-slate-600">
                    {feature.copy}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <VideoSection
        eyebrow="Day"
        companyId={company.id}
        title="1日の流れ動画"
        video={dayVideo}
      />

      <VideoSection
        eyebrow="Cabin"
        companyId={company.id}
        title="船内紹介動画"
        video={onboardVideo}
      />

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Requirements" title="募集条件" />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <InfoCard icon={Ship} label="船種" value={company.vesselType} />
          <InfoCard icon={MapPin} label="勤務地・港" value={company.port} />
          <InfoCard
            icon={BadgeCheck}
            label="未経験"
            value={company.beginner}
            yellow
          />
          <InfoCard
            icon={Sparkles}
            label="資格取得支援"
            value={company.hasQualificationSupport ? "あり" : "要確認"}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {company.tags.map((tag) => (
            <span
              className="rounded-full bg-navy-50 px-3 py-1.5 text-xs font-black text-navy-800"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Work Style" title="休暇・給与" />
        <div className="mt-4 grid gap-3">
          <InfoRow
            icon={CalendarDays}
            label="休暇"
            value={company.vacation}
            subValue={`目安: ${company.vacationDays}日休暇`}
          />
          <InfoRow
            icon={CircleDollarSign}
            label="給与目安"
            value={company.salary}
            subValue="経験・資格・乗船条件により変動"
          />
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="SNS" title="Instagramリンク" />
        <InstagramTrackedLink
          companyId={company.id}
          handle={company.instagramHandle}
          url={instagramUrl}
        />
      </section>

      <section className="px-4 py-5">
        <div className="rounded-lg bg-navy-900 p-4 text-white">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-signal-yellow">
            <Play className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-xl font-black">応募する</h2>
          <p className="mt-2 text-sm font-bold leading-6 text-white/82">
            動画で雰囲気を確認したら、応募フォームから次のステップへ進めます。
          </p>
          <ApplicationTrackedButton
            companyId={company.id}
            url={company.applicationUrl}
          />
        </div>
      </section>
    </AppShell>
  );
}

function VideoSection({
  eyebrow,
  companyId,
  title,
  video,
}: {
  eyebrow: string;
  companyId: string;
  title: string;
  video: Company["videos"][number];
}) {
  return (
    <section className="px-4 py-5">
      <SectionHeader eyebrow={eyebrow} title={title} />
      <article className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="relative h-64 bg-slate-100">
          <Image
            alt={`${video.title}のサムネイル`}
            className="object-cover"
            fill
            sizes="430px"
            src={video.thumbnail}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-black text-navy-900">
            {video.topic}
          </span>
          <span className="absolute bottom-5 right-4 rounded bg-navy-900/85 px-2 py-1 text-xs font-bold text-white">
            {video.duration}
          </span>
        </div>
        <div className="p-4">
          <h2 className="text-lg font-black leading-snug text-navy-900">
            {video.title}
          </h2>
          <p className="mt-2 text-sm font-bold leading-6 text-slate-600">
            応募前に知っておきたいリアルな様子を、短い動画で確認できます。
          </p>
          <div className="mt-4">
            <VideoPlayButton
              companyId={companyId}
              label={video.title}
              url={video.url}
            />
          </div>
        </div>
      </article>
    </section>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  yellow = false,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  yellow?: boolean;
}) {
  return (
    <div className={`rounded-lg p-3 ${yellow ? "bg-signal-yellow/25" : "bg-slate-50"}`}>
      <Icon className="h-5 w-5 text-sea-600" />
      <p className="mt-2 text-[11px] font-black text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-black leading-snug text-navy-900">
        {value}
      </p>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  subValue,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  subValue: string;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-signal-yellow">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs font-black text-slate-400">{label}</p>
        <h2 className="mt-1 text-lg font-black text-navy-900">{value}</h2>
        <p className="mt-1 text-xs font-bold text-slate-500">{subValue}</p>
      </div>
    </div>
  );
}

function getFeatureCards(company: Company) {
  return [
    {
      title: company.beginnerOk ? "未経験から始めやすい" : "経験者向けの募集",
      copy: company.beginnerOk
        ? "最初の作業や安全確認を、先輩と一緒に覚えられます。"
        : "これまでの乗船経験を活かせる募集です。",
      icon: UserRoundCheck,
    },
    {
      title: company.hasPrivateRoom ? "個室で休める環境" : "港に近い働き方",
      copy: company.hasPrivateRoom
        ? company.hasWifi
          ? "個室とWi-Fi環境があり、乗船中の生活イメージを持ちやすい会社です。"
          : "個室ベースで、休む時間と働く時間を分けやすい環境です。"
        : "日帰りや港内勤務が中心で、船の仕事を身近に始めやすい会社です。",
      icon: company.hasWifi ? Wifi : Ship,
    },
    {
      title: company.hasYoungCrew ? "若手がいる職場" : "落ち着いたチーム",
      copy: company.hasQualificationSupport
        ? "若手在籍に加えて、資格取得支援で成長しやすい体制があります。"
        : "若手も働いており、現場の雰囲気を動画で確認できます。",
      icon: Sparkles,
    },
  ];
}
