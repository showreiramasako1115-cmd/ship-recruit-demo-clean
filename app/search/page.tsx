import { Filter } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { SearchFilterPanel } from "@/components/SearchFilterPanel";
import { getCompanies } from "@/lib/companies";

export default async function SearchPage() {
  const companies = await getCompanies();

  return (
    <AppShell>
      <Header />
      <section className="border-b border-slate-200 bg-navy-900 px-4 py-6 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-signal-yellow text-navy-900">
            <Filter className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-signal-yellow">
              Search
            </p>
            <h1 className="text-2xl font-black">条件検索</h1>
          </div>
        </div>
        <p className="mt-3 text-sm font-bold leading-6 text-white/82">
          未経験OK、船種、休暇日数、個室、Wi-Fi、若手、資格取得支援で船会社を絞り込めます。
        </p>
      </section>

      <SearchFilterPanel companies={companies} />
    </AppShell>
  );
}
