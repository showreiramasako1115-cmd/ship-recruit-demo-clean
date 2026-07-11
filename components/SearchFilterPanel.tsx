"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Check, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CompanyCard } from "@/components/CompanyCard";
import type { Company } from "@/lib/companies";

type FeatureKey =
  | "beginnerOk"
  | "hasPrivateRoom"
  | "hasWifi"
  | "hasYoungCrew"
  | "hasQualificationSupport";

const featureOptions: { key: FeatureKey; label: string }[] = [
  { key: "beginnerOk", label: "未経験OK" },
  { key: "hasPrivateRoom", label: "個室あり" },
  { key: "hasWifi", label: "Wi-Fiあり" },
  { key: "hasYoungCrew", label: "若手がいる" },
  { key: "hasQualificationSupport", label: "資格取得支援" },
];

const vacationOptions = [
  { days: 8, label: "休暇8日以上" },
  { days: 10, label: "休暇10日以上" },
  { days: 15, label: "休暇15日以上" },
];

export function SearchFilterPanel({ companies }: { companies: Company[] }) {
  const [keyword, setKeyword] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState<FeatureKey[]>([]);
  const [selectedVessels, setSelectedVessels] = useState<string[]>([]);
  const [selectedVacationDays, setSelectedVacationDays] = useState<number[]>([]);

  const vesselOptions = useMemo(
    () => Array.from(new Set(companies.map((company) => company.vesselType))),
    [companies],
  );

  const filteredCompanies = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return companies.filter((company) => {
      const keywordMatched =
        normalizedKeyword.length === 0 ||
        [
          company.name,
          company.kana,
          company.area,
          company.port,
          company.vesselType,
          company.tagline,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedKeyword);

      const vesselMatched =
        selectedVessels.length === 0 ||
        selectedVessels.includes(company.vesselType);

      const vacationMatched =
        selectedVacationDays.length === 0 ||
        selectedVacationDays.some((days) => company.vacationDays >= days);

      const featureMatched = selectedFeatures.every((key) => company[key]);

      return keywordMatched && vesselMatched && vacationMatched && featureMatched;
    });
  }, [companies, keyword, selectedFeatures, selectedVacationDays, selectedVessels]);

  const hasActiveFilters =
    keyword.trim().length > 0 ||
    selectedFeatures.length > 0 ||
    selectedVessels.length > 0 ||
    selectedVacationDays.length > 0;

  const resetFilters = () => {
    setKeyword("");
    setSelectedFeatures([]);
    setSelectedVessels([]);
    setSelectedVacationDays([]);
  };

  return (
    <>
      <section className="px-4 py-5" id="conditions">
        <label className="flex h-14 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 shadow-sm">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            className="min-w-0 flex-1 text-base font-bold outline-none placeholder:text-slate-400"
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="会社名・港・船種で検索"
            type="search"
            value={keyword}
          />
        </label>

        <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-signal-yellow">
                <SlidersHorizontal className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-sea-600">
                  Filters
                </p>
                <h2 className="text-base font-black text-navy-900">
                  条件を選ぶ
                </h2>
              </div>
            </div>
            <button
              className="flex h-11 items-center gap-1 rounded-lg bg-slate-100 px-3 text-sm font-black text-slate-600"
              disabled={!hasActiveFilters}
              onClick={resetFilters}
              type="button"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              クリア
            </button>
          </div>

          <FilterGroup title="基本条件">
            {featureOptions.map((option) => (
              <CheckButton
                key={option.key}
                label={option.label}
                selected={selectedFeatures.includes(option.key)}
                onClick={() =>
                  toggleValue(option.key, selectedFeatures, setSelectedFeatures)
                }
              />
            ))}
          </FilterGroup>

          <FilterGroup title="船種">
            {vesselOptions.map((vessel) => (
              <CheckButton
                key={vessel}
                label={vessel}
                selected={selectedVessels.includes(vessel)}
                onClick={() =>
                  toggleValue(vessel, selectedVessels, setSelectedVessels)
                }
              />
            ))}
          </FilterGroup>

          <FilterGroup title="休暇日数">
            {vacationOptions.map((option) => (
              <CheckButton
                key={option.days}
                label={option.label}
                selected={selectedVacationDays.includes(option.days)}
                onClick={() =>
                  toggleValue(
                    option.days,
                    selectedVacationDays,
                    setSelectedVacationDays,
                  )
                }
              />
            ))}
          </FilterGroup>
        </div>
      </section>

      <section className="px-4 py-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-sea-600">
              Results
            </p>
            <h2 className="mt-1 text-xl font-black leading-tight text-navy-900">
              {filteredCompanies.length}社が見つかりました
            </h2>
          </div>
          <p className="text-xs font-bold text-slate-500">
            全{companies.length}社
          </p>
        </div>

        {filteredCompanies.length > 0 ? (
          <div className="mt-4 space-y-3" data-testid="search-results">
            {filteredCompanies.map((company) => (
              <CompanyCard company={company} key={company.id} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <p className="text-sm font-black text-navy-900">
              条件に合う会社がありません
            </p>
            <p className="mt-2 text-xs font-bold leading-5 text-slate-500">
              条件を少しゆるめると、候補が見つかりやすくなります。
            </p>
          </div>
        )}
      </section>
    </>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-5">
      <h3 className="text-sm font-black text-navy-900">{title}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2.5">{children}</div>
    </div>
  );
}

function CheckButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={selected}
      className={`flex min-h-14 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-black transition ${
        selected
          ? "border-navy-900 bg-navy-900 text-white shadow-sm"
          : "border-slate-200 bg-white text-slate-700 hover:border-navy-700"
      }`}
      onClick={onClick}
      type="button"
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
          selected
            ? "border-signal-yellow bg-signal-yellow text-navy-900"
            : "border-slate-300 bg-white text-transparent"
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
      <span className="leading-snug">{label}</span>
    </button>
  );
}

function toggleValue<T>(
  value: T,
  selectedValues: T[],
  setSelectedValues: (values: T[]) => void,
) {
  setSelectedValues(
    selectedValues.includes(value)
      ? selectedValues.filter((selectedValue) => selectedValue !== value)
      : [...selectedValues, value],
  );
}
