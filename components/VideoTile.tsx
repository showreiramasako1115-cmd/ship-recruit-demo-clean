import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { Company } from "@/lib/companies";

export function VideoTile({
  video,
}: {
  video: Company["videos"][number];
}) {
  return (
    <Link
      className="block min-w-[150px] overflow-hidden rounded-lg border border-slate-200 bg-white"
      href={video.url}
      target="_blank"
    >
      <div className="relative h-48 bg-slate-100">
        <Image
          alt={`${video.title}のサムネイル`}
          className="object-cover"
          fill
          sizes="160px"
          src={video.thumbnail}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-transparent" />
        <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-1 text-[10px] font-black text-navy-900">
          {video.topic}
        </span>
        <span className="absolute bottom-2 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-signal-yellow text-navy-900">
          <Play className="h-4 w-4 fill-current" />
        </span>
        <span className="absolute bottom-3 right-2 rounded bg-navy-900/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {video.duration}
        </span>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-black leading-snug text-navy-900">
          {video.title}
        </h3>
      </div>
    </Link>
  );
}
