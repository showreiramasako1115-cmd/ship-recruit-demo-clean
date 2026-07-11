import Link from "next/link";
import { Anchor } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center justify-between">
        <Link className="flex items-center gap-2" href="/">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-signal-yellow">
            <Anchor className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span>
            <span className="block text-sm font-black tracking-wide text-navy-900">
              ShipWorks
            </span>
            <span className="block text-[11px] font-bold text-slate-500">
              採用動画カタログ
            </span>
          </span>
        </Link>
        <Link
          className="flex h-11 items-center rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
          href="/search"
        >
          条件検索
        </Link>
      </div>
    </header>
  );
}
