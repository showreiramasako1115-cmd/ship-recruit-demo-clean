"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, Instagram, Play, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { CompanyClickType } from "@/lib/companyPersistence";

type TrackedActionProps = {
  companyId: string;
  clickType: CompanyClickType;
  label: string;
  url: string;
  className: string;
  children: ReactNode;
  external?: boolean;
};

export function TrackedActionLink({
  companyId,
  clickType,
  label,
  url,
  className,
  children,
  external = true,
}: TrackedActionProps) {
  const href = url || "#";

  const handleClick = () => {
    void trackClick(companyId, clickType, label, url);
  };

  if (external) {
    return (
      <a
        className={className}
        href={href}
        onClick={handleClick}
        rel="noreferrer"
        target="_blank"
      >
        {children}
      </a>
    );
  }

  return (
    <Link className={className} href={href} onClick={handleClick}>
      {children}
    </Link>
  );
}

export function VideoPlayButton({
  companyId,
  label,
  url,
}: {
  companyId: string;
  label: string;
  url: string;
}) {
  return (
    <TrackedActionLink
      className="flex h-12 items-center justify-center gap-2 rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
      clickType="video"
      companyId={companyId}
      label={label}
      url={url}
    >
      <Play className="h-4 w-4 fill-current" />
      動画を見る
    </TrackedActionLink>
  );
}

export function InstagramTrackedLink({
  companyId,
  handle,
  url,
}: {
  companyId: string;
  handle: string;
  url: string;
}) {
  return (
    <TrackedActionLink
      className="mt-4 flex min-h-16 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      clickType="instagram"
      companyId={companyId}
      label={handle || "Instagram"}
      url={url}
    >
      <span className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-signal-yellow text-navy-900">
          <Instagram className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-base font-black text-navy-900">
            {handle || "Instagram"}
          </span>
          <span className="block text-sm font-bold text-slate-500">
            船内生活や現場の雰囲気を見る
          </span>
        </span>
      </span>
      <ExternalLink className="h-5 w-5 shrink-0 text-slate-400" />
    </TrackedActionLink>
  );
}

export function ApplicationTrackedButton({
  companyId,
  url,
}: {
  companyId: string;
  url: string;
}) {
  return (
    <TrackedActionLink
      className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-signal-yellow text-base font-black text-navy-900"
      clickType="application"
      companyId={companyId}
      label="応募フォーム"
      url={url}
    >
      <Send className="h-5 w-5" />
      応募フォームへ進む
    </TrackedActionLink>
  );
}

async function trackClick(
  companyId: string,
  clickType: CompanyClickType,
  targetLabel: string,
  targetUrl: string,
) {
  if (!supabase) {
    return;
  }

  await supabase.from("company_clicks").insert({
    company_id: companyId,
    click_type: clickType,
    target_label: targetLabel,
    target_url: targetUrl,
  });
}
