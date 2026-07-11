import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import {
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Instagram,
  MapPin,
  PlayCircle,
  Ship,
} from "lucide-react";
import type { Company } from "@/lib/companies";

export function CompanyCard({ company }: { company: Company }) {
  return (
    <Link
      className="block overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      data-testid="company-card"
      href={`/companies/${company.id}`}
    >
      <div className="grid grid-cols-[112px_1fr] gap-3 p-3.5">
        <div className="relative h-44 overflow-hidden rounded-lg bg-slate-100">
          <Image
            alt={`${company.name}の船上写真`}
            className="object-cover"
            fill
            sizes="108px"
            src={company.image}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900/55 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-navy-900/90 px-2 py-1 text-xs font-black text-white">
            <PlayCircle className="h-3.5 w-3.5 text-signal-yellow" />
            動画あり
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-base font-black leading-tight text-navy-900">
                {company.name}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-sm font-bold text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{company.area}</span>
              </p>
            </div>
            <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-300" />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <InfoPill icon={Ship} label="船種" value={company.vesselType} />
            <InfoPill
              icon={BadgeCheck}
              label="未経験"
              value={company.beginnerOk ? "未経験OK" : company.beginner}
              yellow
            />
            <InfoPill icon={CalendarDays} label="休暇" value={company.vacation} />
            <InfoPill
              icon={CircleDollarSign}
              label="給与目安"
              value={company.salary}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2 py-1 text-xs font-black text-white">
              <PlayCircle className="h-3.5 w-3.5 text-signal-yellow" />
              動画あり {company.videoCount}本
            </span>
            {company.hasInstagram ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-signal-yellow px-2 py-1 text-xs font-black text-navy-900">
                <Instagram className="h-3.5 w-3.5" />
                Instagramあり
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}

function InfoPill({
  icon: Icon,
  label,
  value,
  yellow = false,
}: {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  yellow?: boolean;
}) {
  return (
    <div
      className={`rounded-lg px-2 py-2 ${
        yellow ? "bg-signal-yellow/25" : "bg-slate-50"
      }`}
    >
      <div className="flex items-center gap-1 text-[11px] font-black text-slate-500">
        <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
        {label}
      </div>
      <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-navy-900">
        {value}
      </p>
    </div>
  );
}
