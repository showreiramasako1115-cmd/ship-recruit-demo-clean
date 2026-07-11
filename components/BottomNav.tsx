"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, Search, SlidersHorizontal } from "lucide-react";

const navItems = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/search", label: "検索", icon: Search },
  { href: "/companies", label: "会社", icon: Building2 },
  { href: "/search#conditions", label: "条件", icon: SlidersHorizontal },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 border-t border-slate-200 bg-white/95 px-3 pb-4 pt-2 backdrop-blur">
      <div className="grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href.split("#")[0]);

          return (
            <Link
              aria-label={item.label}
              className={`flex h-16 flex-col items-center justify-center gap-1 rounded-lg text-xs font-black transition ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
              href={item.href}
              key={item.href}
              title={item.label}
            >
              <Icon className="h-5 w-5" strokeWidth={2.2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
