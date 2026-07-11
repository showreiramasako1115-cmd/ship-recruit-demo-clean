import Link from "next/link";
import { Building2, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CompanyCard } from "@/components/CompanyCard";
import { Header } from "@/components/Header";
import { SectionHeader } from "@/components/SectionHeader";
import { getCompanies } from "@/lib/companies";

export default async function CompaniesPage() {
  const companies = await getCompanies();

  return (
    <AppShell>
      <Header />
      <section className="px-4 py-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-signal-yellow">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-sea-600">
                Company
              </p>
              <h1 className="text-2xl font-black text-navy-900">会社一覧</h1>
            </div>
          </div>
          <p className="mt-3 text-sm font-bold leading-6 text-slate-600">
            船種、未経験OK、休暇、給与目安、動画・Instagramの有無をカードで比較できます。
          </p>
          <Link
            className="mt-4 flex h-11 items-center justify-center gap-2 rounded-lg bg-signal-yellow text-sm font-black text-navy-900"
            href="/search"
          >
            <SlidersHorizontal className="h-4 w-4" />
            条件を絞り込む
          </Link>
        </div>
      </section>

      <section className="px-4 py-2">
        <div className="flex gap-2 overflow-x-auto pb-3">
          {["おすすめ", "未経験OK", "動画あり", "Instagramあり", "休暇重視"].map(
            (item) => (
              <button
                className="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700"
                key={item}
                type="button"
              >
                {item}
              </button>
            ),
          )}
        </div>
      </section>

      <section className="px-4 py-4">
        <SectionHeader
          eyebrow="All Companies"
          title={`掲載中の船会社 ${companies.length}社`}
        />
        <div className="mt-4 space-y-3">
          {companies.map((company) => (
            <CompanyCard company={company} key={company.id} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
