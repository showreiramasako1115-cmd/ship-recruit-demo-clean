import { supabase } from "./supabase";
import { rowToCompany, type CompanyRow } from "./companyPersistence";

export type VideoTopic =
  | "採用PR"
  | "船内生活"
  | "1日の流れ"
  | "休暇"
  | "未経験"
  | "インタビュー";

export type CompanyVideo = {
  title: string;
  topic: VideoTopic;
  duration: string;
  thumbnail: string;
  url: string;
};

export type Company = {
  id: string;
  name: string;
  kana: string;
  tagline: string;
  area: string;
  port: string;
  vesselType: string;
  salary: string;
  vacation: string;
  vacationDays: number;
  beginner: string;
  beginnerOk: boolean;
  hasPrivateRoom: boolean;
  hasWifi: boolean;
  hasYoungCrew: boolean;
  hasQualificationSupport: boolean;
  image: string;
  videoCount: number;
  hasInstagram: boolean;
  instagramHandle: string;
  instagramUrl: string;
  applicationUrl: string;
  tags: string[];
  topics: VideoTopic[];
  description: string;
  onboardLife: string[];
  workStyle: string[];
  videos: CompanyVideo[];
};

export const demoCompanies: Company[] = [
  {
    id: "setouchi-blue-line",
    name: "サンプル海運A",
    kana: "さんぷるかいうんえー",
    tagline: "未経験から内航船員へ。生活リズムまで見せる採用動画あり。",
    area: "瀬戸内・関西",
    port: "神戸港 / 今治港",
    vesselType: "内航貨物船",
    salary: "月給28万〜42万円",
    vacation: "30日乗船 / 10日休暇",
    vacationDays: 10,
    beginner: "未経験OK",
    beginnerOk: true,
    hasPrivateRoom: true,
    hasWifi: true,
    hasYoungCrew: true,
    hasQualificationSupport: true,
    image: "/ships/deck-blue.jpg",
    videoCount: 7,
    hasInstagram: true,
    instagramHandle: "@sample_kaiun_a",
    instagramUrl: "https://example.com/instagram/sample-kaiun-a",
    applicationUrl: "https://example.com/apply/setouchi-blue-line",
    tags: ["個室あり", "Wi-Fiあり", "資格取得支援", "若手在籍"],
    topics: ["採用PR", "船内生活", "1日の流れ", "未経験"],
    description:
      "瀬戸内エリアを中心に穀物・資材輸送を行う内航船会社。若手育成に力を入れ、乗船前の不安を動画で確認できます。",
    onboardLife: ["個室ベースの船内生活", "Wi-Fi利用の相談可", "休憩時間の過ごし方を動画で紹介"],
    workStyle: ["甲板作業から段階的に習得", "先輩同乗で未経験をフォロー", "資格取得費用を一部補助"],
    videos: [
      {
        title: "サンプル海運A 採用PR",
        topic: "採用PR",
        duration: "0:45",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/sample-kaiun-a/pr",
      },
      {
        title: "はじめての乗船前に見る船内ルームツアー",
        topic: "船内生活",
        duration: "1:12",
        thumbnail: "/ships/bow-work.jpg",
        url: "https://example.com/videos/setouchi/cabin",
      },
      {
        title: "若手甲板員の1日",
        topic: "1日の流れ",
        duration: "0:58",
        thumbnail: "/ships/cargo-hold.jpg",
        url: "https://example.com/videos/setouchi/day",
      },
      {
        title: "未経験で入った先輩の本音",
        topic: "未経験",
        duration: "1:26",
        thumbnail: "/ships/loading-work.jpg",
        url: "https://example.com/videos/setouchi/interview",
      },
    ],
  },
  {
    id: "kobe-harbor-crew",
    name: "サンプルマリンB",
    kana: "さんぷるまりんびー",
    tagline: "港に近い働き方。休暇サイクルと人間関係を先に確認。",
    area: "関西",
    port: "神戸港",
    vesselType: "港湾作業船",
    salary: "月給26万〜38万円",
    vacation: "週休制 / 月8〜10日休み",
    vacationDays: 8,
    beginner: "未経験OK",
    beginnerOk: true,
    hasPrivateRoom: false,
    hasWifi: false,
    hasYoungCrew: true,
    hasQualificationSupport: true,
    image: "/ships/port-crane.jpg",
    videoCount: 5,
    hasInstagram: true,
    instagramHandle: "@sample_marine_b",
    instagramUrl: "https://example.com/instagram/sample-marine-b",
    applicationUrl: "https://example.com/apply/kobe-harbor-crew",
    tags: ["日帰り多め", "面談前見学", "若手在籍", "資格取得支援"],
    topics: ["採用PR", "船内生活", "1日の流れ", "休暇", "未経験"],
    description:
      "港湾まわりの作業を支えるチーム。船の仕事が初めての人にも、作業内容と雰囲気が伝わる短尺動画を用意しています。",
    onboardLife: ["日帰り勤務が多め", "現場ごとのチーム作業", "休憩場所と食事環境を事前確認"],
    workStyle: ["先輩の横で基本作業を習得", "天候に合わせた安全判断", "港湾作業の資格取得を支援"],
    videos: [
      {
        title: "サンプルマリンB 採用PR",
        topic: "採用PR",
        duration: "0:42",
        thumbnail: "/ships/port-crane.jpg",
        url: "https://example.com/videos/kobe/pr",
      },
      {
        title: "港で働く1日の流れ",
        topic: "1日の流れ",
        duration: "1:04",
        thumbnail: "/ships/port-crane.jpg",
        url: "https://example.com/videos/kobe/day",
      },
      {
        title: "休憩場所と港の過ごし方",
        topic: "船内生活",
        duration: "0:51",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/kobe/cabin",
      },
      {
        title: "休みと働き方を正直に説明",
        topic: "休暇",
        duration: "0:46",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/kobe/vacation",
      },
    ],
  },
  {
    id: "kyushu-coastal-works",
    name: "デモ内航船社C",
    kana: "でもないこうせんしゃしー",
    tagline: "資格取得と成長を重視。船内生活のリアルを短尺で公開。",
    area: "九州・中四国",
    port: "博多港 / 北九州港",
    vesselType: "内航貨物船",
    salary: "月給30万〜45万円",
    vacation: "45日乗船 / 15日休暇",
    vacationDays: 15,
    beginner: "未経験OK",
    beginnerOk: true,
    hasPrivateRoom: true,
    hasWifi: true,
    hasYoungCrew: true,
    hasQualificationSupport: true,
    image: "/ships/cargo-hold.jpg",
    videoCount: 8,
    hasInstagram: true,
    instagramHandle: "@demo_naiko_c",
    instagramUrl: "https://example.com/instagram/demo-naiko-c",
    applicationUrl: "https://example.com/apply/kyushu-coastal-works",
    tags: ["高収入", "個室あり", "Wi-Fiあり", "資格取得支援"],
    topics: ["採用PR", "船内生活", "休暇", "インタビュー"],
    description:
      "九州から中四国の航路を中心に運航。収入・休暇・船内環境を事前に見せることで、転職希望者の不安を減らします。",
    onboardLife: ["個室と共有スペースを動画で確認", "Wi-Fi利用の相談可", "長期乗船の過ごし方を説明"],
    workStyle: ["甲板・荷役の基本から育成", "資格取得後の昇給目安あり", "安全教育を定期実施"],
    videos: [
      {
        title: "デモ内航船社C 採用PR",
        topic: "採用PR",
        duration: "0:48",
        thumbnail: "/ships/cargo-hold.jpg",
        url: "https://example.com/videos/kyushu/pr",
      },
      {
        title: "長期乗船の生活リズム",
        topic: "船内生活",
        duration: "1:18",
        thumbnail: "/ships/bow-work.jpg",
        url: "https://example.com/videos/kyushu/cabin",
      },
      {
        title: "若手甲板員の1日",
        topic: "1日の流れ",
        duration: "1:02",
        thumbnail: "/ships/loading-work.jpg",
        url: "https://example.com/videos/kyushu/day",
      },
      {
        title: "休暇中の過ごし方と帰省",
        topic: "休暇",
        duration: "0:52",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/kyushu/vacation",
      },
    ],
  },
  {
    id: "tokyo-bay-marine",
    name: "架空フェリーD",
    kana: "かくうふぇりーでぃー",
    tagline: "首都圏の海を支える仕事。日帰り多めで船の仕事を始めやすい。",
    area: "関東",
    port: "東京港 / 横浜港",
    vesselType: "タグボート・作業船",
    salary: "月給27万〜40万円",
    vacation: "シフト制 / 月8〜10日休み",
    vacationDays: 8,
    beginner: "未経験OK",
    beginnerOk: true,
    hasPrivateRoom: false,
    hasWifi: true,
    hasYoungCrew: true,
    hasQualificationSupport: true,
    image: "/ships/loading-work.jpg",
    videoCount: 6,
    hasInstagram: true,
    instagramHandle: "@fiction_ferry_d",
    instagramUrl: "https://example.com/instagram/fiction-ferry-d",
    applicationUrl: "https://example.com/apply/tokyo-bay-marine",
    tags: ["日帰り多め", "都市部勤務", "Wi-Fiあり", "若手在籍"],
    topics: ["採用PR", "船内生活", "1日の流れ", "未経験"],
    description:
      "東京湾内の港湾作業を支える船会社。船の仕事を身近に感じてもらうため、現場の流れやチームの雰囲気を動画で公開しています。",
    onboardLife: ["日帰り勤務中心", "港内の休憩スペースあり", "現場ごとのチーム連携を紹介"],
    workStyle: ["ロープ作業から安全に習得", "先輩が同乗して実地研修", "港湾資格の取得を支援"],
    videos: [
      {
        title: "架空フェリーD 採用PR",
        topic: "採用PR",
        duration: "0:44",
        thumbnail: "/ships/loading-work.jpg",
        url: "https://example.com/videos/tokyo/pr",
      },
      {
        title: "東京湾で働く若手の1日",
        topic: "1日の流れ",
        duration: "1:07",
        thumbnail: "/ships/loading-work.jpg",
        url: "https://example.com/videos/tokyo/day",
      },
      {
        title: "港内作業船の船内紹介",
        topic: "船内生活",
        duration: "0:59",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/tokyo/cabin",
      },
      {
        title: "未経験者向け安全研修",
        topic: "未経験",
        duration: "0:55",
        thumbnail: "/ships/port-crane.jpg",
        url: "https://example.com/videos/tokyo/training",
      },
    ],
  },
  {
    id: "hokkaido-north-sea",
    name: "テスト港湾作業E",
    kana: "てすとこうわんさぎょういー",
    tagline: "海が好きな若手歓迎。寒冷地航路の働き方と休暇を丁寧に紹介。",
    area: "北海道・東北",
    port: "苫小牧港 / 函館港",
    vesselType: "フェリー・貨客船",
    salary: "月給29万〜43万円",
    vacation: "20日乗船 / 10日休暇",
    vacationDays: 10,
    beginner: "未経験OK",
    beginnerOk: true,
    hasPrivateRoom: true,
    hasWifi: false,
    hasYoungCrew: true,
    hasQualificationSupport: false,
    image: "/ships/bow-work.jpg",
    videoCount: 4,
    hasInstagram: true,
    instagramHandle: "@test_portwork_e",
    instagramUrl: "https://example.com/instagram/test-portwork-e",
    applicationUrl: "https://example.com/apply/hokkaido-north-sea",
    tags: ["フェリー", "個室あり", "若手在籍", "休暇重視"],
    topics: ["採用PR", "船内生活", "休暇", "インタビュー"],
    description:
      "北海道と東北の航路をつなぐフェリー・貨客船の運航会社。船内生活、接客、休暇の取り方を応募前に確認できます。",
    onboardLife: ["船室と共有スペースを紹介", "食事と入浴環境を動画で確認", "寒冷地航路の装備を説明"],
    workStyle: ["船内案内と甲板補助から開始", "接客と安全確認を段階的に習得", "休暇予定を早めに共有"],
    videos: [
      {
        title: "テスト港湾作業E 採用PR",
        topic: "採用PR",
        duration: "0:47",
        thumbnail: "/ships/bow-work.jpg",
        url: "https://example.com/videos/hokkaido/pr",
      },
      {
        title: "フェリー船内生活のリアル",
        topic: "船内生活",
        duration: "1:21",
        thumbnail: "/ships/bow-work.jpg",
        url: "https://example.com/videos/hokkaido/cabin",
      },
      {
        title: "船内スタッフの1日",
        topic: "1日の流れ",
        duration: "1:05",
        thumbnail: "/ships/port-crane.jpg",
        url: "https://example.com/videos/hokkaido/day",
      },
      {
        title: "休暇サイクルと帰省の流れ",
        topic: "休暇",
        duration: "0:49",
        thumbnail: "/ships/deck-blue.jpg",
        url: "https://example.com/videos/hokkaido/vacation",
      },
    ],
  },
];

export async function getCompanies() {
  if (!supabase) {
    return demoCompanies;
  }

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data?.length) {
    return demoCompanies;
  }

  return (data as CompanyRow[]).map(rowToCompany);
}

export async function getCompanyById(id: string) {
  const companies = await getCompanies();
  return companies.find((company) => company.id === id) ?? null;
}
