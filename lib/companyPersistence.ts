import type { Company, CompanyVideo, VideoTopic } from "./companies";

export type CompanyClickType = "video" | "instagram" | "application";

export type CompanyRow = {
  id: string;
  name: string;
  kana?: string | null;
  tagline?: string | null;
  area?: string | null;
  port?: string | null;
  vessel_type?: string | null;
  salary?: string | null;
  vacation?: string | null;
  vacation_days?: number | null;
  beginner?: string | null;
  beginner_ok?: boolean | null;
  has_private_room?: boolean | null;
  has_wifi?: boolean | null;
  has_young_crew?: boolean | null;
  has_qualification_support?: boolean | null;
  image?: string | null;
  video_count?: number | null;
  has_instagram?: boolean | null;
  instagram_handle?: string | null;
  instagram_url?: string | null;
  application_url?: string | null;
  tags?: string[] | null;
  topics?: string[] | null;
  description?: string | null;
  onboard_life?: string[] | null;
  work_style?: string[] | null;
  videos?: CompanyVideo[] | null;
};

export type ClickSummary = {
  companyId: string;
  video: number;
  instagram: number;
  application: number;
  total: number;
};

export const emptyCompany: Company = {
  id: "",
  name: "",
  kana: "",
  tagline: "",
  area: "",
  port: "",
  vesselType: "",
  salary: "",
  vacation: "",
  vacationDays: 0,
  beginner: "未経験OK",
  beginnerOk: true,
  hasPrivateRoom: false,
  hasWifi: false,
  hasYoungCrew: true,
  hasQualificationSupport: false,
  image: "/ships/deck-blue.jpg",
  videoCount: 0,
  hasInstagram: true,
  instagramHandle: "",
  instagramUrl: "",
  applicationUrl: "",
  tags: [],
  topics: ["採用PR"],
  description: "",
  onboardLife: [],
  workStyle: [],
  videos: [
    {
      title: "採用PR動画",
      topic: "採用PR",
      duration: "0:45",
      thumbnail: "/ships/deck-blue.jpg",
      url: "",
    },
    {
      title: "1日の流れ動画",
      topic: "1日の流れ",
      duration: "1:00",
      thumbnail: "/ships/loading-work.jpg",
      url: "",
    },
    {
      title: "船内紹介動画",
      topic: "船内生活",
      duration: "1:00",
      thumbnail: "/ships/bow-work.jpg",
      url: "",
    },
  ],
};

export function companyToRow(company: Company): CompanyRow {
  return {
    id: company.id,
    name: company.name,
    kana: company.kana,
    tagline: company.tagline,
    area: company.area,
    port: company.port,
    vessel_type: company.vesselType,
    salary: company.salary,
    vacation: company.vacation,
    vacation_days: company.vacationDays,
    beginner: company.beginner,
    beginner_ok: company.beginnerOk,
    has_private_room: company.hasPrivateRoom,
    has_wifi: company.hasWifi,
    has_young_crew: company.hasYoungCrew,
    has_qualification_support: company.hasQualificationSupport,
    image: company.image,
    video_count: company.videoCount,
    has_instagram: company.hasInstagram,
    instagram_handle: company.instagramHandle,
    instagram_url: company.instagramUrl,
    application_url: company.applicationUrl,
    tags: company.tags,
    topics: company.topics,
    description: company.description,
    onboard_life: company.onboardLife,
    work_style: company.workStyle,
    videos: company.videos,
  };
}

export function rowToCompany(row: CompanyRow): Company {
  const videos = Array.isArray(row.videos) ? row.videos : emptyCompany.videos;

  return {
    id: row.id,
    name: row.name,
    kana: row.kana ?? "",
    tagline: row.tagline ?? "",
    area: row.area ?? "",
    port: row.port ?? "",
    vesselType: row.vessel_type ?? "",
    salary: row.salary ?? "",
    vacation: row.vacation ?? "",
    vacationDays: row.vacation_days ?? 0,
    beginner: row.beginner ?? "未経験OK",
    beginnerOk: row.beginner_ok ?? true,
    hasPrivateRoom: row.has_private_room ?? false,
    hasWifi: row.has_wifi ?? false,
    hasYoungCrew: row.has_young_crew ?? false,
    hasQualificationSupport: row.has_qualification_support ?? false,
    image: row.image ?? "/ships/deck-blue.jpg",
    videoCount: row.video_count ?? videos.length,
    hasInstagram: row.has_instagram ?? Boolean(row.instagram_url),
    instagramHandle: row.instagram_handle ?? "",
    instagramUrl: row.instagram_url ?? "",
    applicationUrl: row.application_url ?? "",
    tags: row.tags ?? [],
    topics: (row.topics ?? []) as VideoTopic[],
    description: row.description ?? "",
    onboardLife: row.onboard_life ?? [],
    workStyle: row.work_style ?? [],
    videos,
  };
}

export function splitLines(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinLines(values: string[]) {
  return values.join("\n");
}

export function buildClickSummary(
  rows: { company_id: string; click_type: CompanyClickType }[],
) {
  const summary = new Map<string, ClickSummary>();

  for (const row of rows) {
    const current =
      summary.get(row.company_id) ??
      ({
        companyId: row.company_id,
        video: 0,
        instagram: 0,
        application: 0,
        total: 0,
      } satisfies ClickSummary);

    current[row.click_type] += 1;
    current.total += 1;
    summary.set(row.company_id, current);
  }

  return summary;
}
