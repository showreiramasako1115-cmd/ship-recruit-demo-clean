import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, PlayCircle, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CompanyCard } from "@/components/CompanyCard";
import { Header } from "@/components/Header";
import { SectionHeader } from "@/components/SectionHeader";
import { VideoTile } from "@/components/VideoTile";
import { getCompanies } from "@/lib/companies";

const trustPoints = [
  "船内生活",
  "休暇サイクル",
  "未経験OK",
  "人間関係",
];

export default async function HomePage() {
  const companies = await getCompanies();
  const featuredCompany = companies[0];

  return (
    <AppShell>
      <Header />
      <section className="px-4 pb-6 pt-4">
        <div className="relative overflow-hidden rounded-lg bg-navy-900 text-white">
          <div className="absolute inset-0">
            <Image
              alt="船上から見える港と海"
              className="object-cover opacity-65"
              fill
              priority
              sizes="430px"
              src="/ships/deck-blue.jpg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/55 to-navy-900/15" />
          </div>
          <div className="relative min-h-[430px] px-5 pb-5 pt-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold backdrop-blur">
              <PlayCircle className="h-4 w-4 text-signal-yellow" />
              採用動画で船のリアルを先に見る
            </div>
            <h1 className="mt-5 max-w-[320px] text-4xl font-black leading-[1.08]">
              船会社を、動画で比べて選ぶ。
            </h1>
            <p className="mt-4 max-w-[300px] text-sm font-bold leading-7 text-white/88">
              求人票だけでは分からない船内生活、休暇、人間関係をスマホで確認できます。
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Link
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
                href="/search"
              >
                <Search className="h-4 w-4" />
                条件で探す
              </Link>
              <Link
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-white/14 px-4 text-sm font-black text-white backdrop-blur"
                href="/companies"
              >
                一覧を見る
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {trustPoints.map((point) => (
                <div
                  className="flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-xs font-bold backdrop-blur"
                  key={point}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-signal-yellow" />
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader
          action={
            <Link className="text-xs font-black text-sea-600" href="/search">
              条件検索
            </Link>
          }
          eyebrow="Start"
          title="不安から探せる"
        />
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            ["船内生活が不安", "部屋・食事・Wi-Fiを見る"],
            ["休みが不安", "乗船日数と休暇を見る"],
            ["未経験が不安", "研修と先輩の声を見る"],
            ["人間関係が不安", "若手インタビューを見る"],
          ].map(([title, copy]) => (
            <Link
              className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
              href="/search"
              key={title}
            >
              <Compass className="h-5 w-5 text-signal-amber" />
              <h3 className="mt-3 text-sm font-black text-navy-900">{title}</h3>
              <p className="mt-1 text-xs font-bold leading-5 text-slate-500">
                {copy}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Featured" title="注目の船会社" />
        <div className="mt-4 space-y-3">
          {companies.slice(0, 2).map((company) => (
            <CompanyCard company={company} key={company.id} />
          ))}
        </div>
      </section>

      <section className="px-4 py-5">
        <SectionHeader eyebrow="Video" title="まず見るべき動画" />
        <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {featuredCompany.videos.map((video) => (
            <VideoTile key={video.title} video={video} />
          ))}
        </div>
      </section>

      <section className="px-4 py-5">
        <Link
          className="flex items-center justify-between rounded-lg bg-navy-900 p-4 text-white"
          href="/for-companies"
        >
          <span>
            <span className="block text-[11px] font-black text-signal-yellow">
              船会社の採用ご担当者さまへ
            </span>
            <span className="mt-1 block text-sm font-black">
              採用動画の制作・掲載について
            </span>
          </span>
          <ArrowRight className="h-5 w-5 text-signal-yellow" />
        </Link>
      </section>
    </AppShell>
  );
}
