import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 text-navy-900">
      <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white pb-28 shadow-app">
        <div className="bg-signal-yellow px-4 py-2 text-center text-[11px] font-black leading-5 text-navy-900">
          ※このページは営業提案用のデモです。掲載会社・条件・画像は架空のサンプルです。
        </div>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
