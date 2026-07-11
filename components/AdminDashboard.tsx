"use client";

import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  BarChart3,
  Check,
  Database,
  LogOut,
  Plus,
  Save,
  Ship,
} from "lucide-react";
import {
  buildClickSummary,
  companyToRow,
  emptyCompany,
  joinLines,
  rowToCompany,
  splitLines,
  type ClickSummary,
  type CompanyRow,
} from "@/lib/companyPersistence";
import { demoCompanies, type Company, type CompanyVideo, type VideoTopic } from "@/lib/companies";
import { supabase } from "@/lib/supabase";

const videoTopics: VideoTopic[] = [
  "採用PR",
  "1日の流れ",
  "船内生活",
  "休暇",
  "未経験",
  "インタビュー",
];

export function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [form, setForm] = useState<Company>(emptyCompany);
  const [clicks, setClicks] = useState<Map<string, ClickSummary>>(new Map());
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const selectedSummary = useMemo(
    () =>
      companies.map((company) => ({
        company,
        summary:
          clicks.get(company.id) ??
          ({
            companyId: company.id,
            video: 0,
            instagram: 0,
            application: 0,
            total: 0,
          } satisfies ClickSummary),
      })),
    [clicks, companies],
  );

  useEffect(() => {
    if (!supabase) {
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        void loadAdminData();
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        void loadAdminData();
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn() {
    if (!supabase) {
      return;
    }

    setIsLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setIsLoading(false);

    if (error) {
      setMessage(`ログインできませんでした: ${error.message}`);
      return;
    }

    setPassword("");
  }

  async function signOut() {
    if (!supabase) {
      return;
    }
    await supabase.auth.signOut();
    setSession(null);
    setCompanies([]);
    setClicks(new Map());
  }

  async function loadAdminData() {
    if (!supabase) {
      return;
    }

    setIsLoading(true);
    const [{ data: companyRows, error: companyError }, { data: clickRows }] =
      await Promise.all([
        supabase.from("companies").select("*").order("name", { ascending: true }),
        supabase.from("company_clicks").select("company_id, click_type"),
      ]);

    setIsLoading(false);

    if (companyError) {
      setMessage(`会社データを読み込めませんでした: ${companyError.message}`);
      return;
    }

    const nextCompanies = ((companyRows ?? []) as CompanyRow[]).map(rowToCompany);
    setCompanies(nextCompanies);
    setForm(nextCompanies[0] ?? emptyCompany);
    setClicks(buildClickSummary((clickRows ?? []) as { company_id: string; click_type: "video" | "instagram" | "application" }[]));
  }

  async function saveCompany() {
    if (!supabase) {
      return;
    }

    if (!form.id.trim() || !form.name.trim()) {
      setMessage("会社IDと会社名は必須です。");
      return;
    }

    const nextForm = {
      ...form,
      id: form.id.trim(),
      videoCount: form.videos.filter((video) => video.url || video.title).length,
      topics: Array.from(new Set(form.videos.map((video) => video.topic))),
    };

    setIsLoading(true);
    const { error } = await supabase.from("companies").upsert(companyToRow(nextForm));
    setIsLoading(false);

    if (error) {
      setMessage(`保存できませんでした: ${error.message}`);
      return;
    }

    setMessage("会社情報を保存しました。");
    await loadAdminData();
    setForm(nextForm);
  }

  async function seedDemoCompanies() {
    if (!supabase) {
      return;
    }

    setIsLoading(true);
    const { error } = await supabase
      .from("companies")
      .upsert(demoCompanies.map(companyToRow));
    setIsLoading(false);

    if (error) {
      setMessage(`デモデータを登録できませんでした: ${error.message}`);
      return;
    }

    setMessage("デモ会社5社をSupabaseに登録しました。");
    await loadAdminData();
  }

  if (!supabase) {
    return (
      <AdminShell>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Database className="h-8 w-8 text-signal-amber" />
          <h1 className="mt-4 text-2xl font-black text-navy-900">
            Supabase設定が必要です
          </h1>
          <p className="mt-3 text-base font-bold leading-7 text-slate-600">
            `.env.local` に `NEXT_PUBLIC_SUPABASE_URL` と
            `NEXT_PUBLIC_SUPABASE_ANON_KEY` を設定してからビルドしてください。
          </p>
        </div>
      </AdminShell>
    );
  }

  if (!session) {
    return (
      <AdminShell>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Ship className="h-8 w-8 text-signal-amber" />
          <h1 className="mt-4 text-2xl font-black text-navy-900">
            管理者ログイン
          </h1>
          <p className="mt-2 text-sm font-bold leading-6 text-slate-600">
            Supabase Authに登録した管理者メールアドレスでログインしてください。
          </p>
          <div className="mt-5 grid gap-3">
            <TextInput
              label="メール"
              onChange={setEmail}
              type="email"
              value={email}
            />
            <TextInput
              label="パスワード"
              onChange={setPassword}
              type="password"
              value={password}
            />
            <button
              className="flex h-14 items-center justify-center rounded-lg bg-navy-900 text-base font-black text-white"
              disabled={isLoading}
              onClick={signIn}
              type="button"
            >
              ログイン
            </button>
          </div>
          {message ? (
            <p className="mt-4 text-sm font-bold text-red-600">{message}</p>
          ) : null}
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-sea-600">
            Admin
          </p>
          <h1 className="text-2xl font-black text-navy-900">管理画面</h1>
        </div>
        <button
          className="flex h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-black text-slate-700"
          onClick={signOut}
          type="button"
        >
          <LogOut className="h-4 w-4" />
          ログアウト
        </button>
      </div>

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <button
            className="flex min-h-12 items-center gap-2 rounded-lg bg-signal-yellow px-4 text-sm font-black text-navy-900"
            onClick={() => setForm({ ...emptyCompany, id: `company-${Date.now()}` })}
            type="button"
          >
            <Plus className="h-4 w-4" />
            新規作成
          </button>
          <button
            className="flex min-h-12 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-black text-white"
            disabled={isLoading}
            onClick={seedDemoCompanies}
            type="button"
          >
            <Database className="h-4 w-4" />
            デモ5社を登録
          </button>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {companies.map((company) => (
            <button
              className={`h-10 shrink-0 rounded-lg px-3 text-sm font-black ${
                form.id === company.id
                  ? "bg-navy-900 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
              key={company.id}
              onClick={() => setForm(company)}
              type="button"
            >
              {company.name}
            </button>
          ))}
        </div>
      </section>

      <CompanyForm
        form={form}
        isLoading={isLoading}
        onChange={setForm}
        onSave={saveCompany}
      />

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-sea-600" />
          <h2 className="text-lg font-black text-navy-900">
            会社ごとのクリック数
          </h2>
        </div>
        <div className="mt-4 grid gap-3">
          {selectedSummary.length > 0 ? (
            selectedSummary.map(({ company, summary }) => (
              <div className="rounded-lg bg-slate-50 p-3" key={company.id}>
                <p className="text-base font-black text-navy-900">
                  {company.name}
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2 text-center">
                  <Metric label="動画" value={summary.video} />
                  <Metric label="Instagram" value={summary.instagram} />
                  <Metric label="応募" value={summary.application} />
                  <Metric label="合計" value={summary.total} yellow />
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm font-bold text-slate-500">
              会社データがまだありません。
            </p>
          )}
        </div>
      </section>

      {message ? (
        <p className="mt-4 rounded-lg bg-signal-yellow/25 p-3 text-sm font-black text-navy-900">
          {message}
        </p>
      ) : null}
    </AdminShell>
  );
}

function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-slate-100 px-4 pb-10 pt-5 text-navy-900">
      {children}
    </main>
  );
}

function CompanyForm({
  form,
  isLoading,
  onChange,
  onSave,
}: {
  form: Company;
  isLoading: boolean;
  onChange: (company: Company) => void;
  onSave: () => void;
}) {
  const setField = <K extends keyof Company>(key: K, value: Company[K]) => {
    onChange({ ...form, [key]: value });
  };

  return (
    <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Ship className="h-5 w-5 text-sea-600" />
        <h2 className="text-lg font-black text-navy-900">会社情報を編集</h2>
      </div>

      <div className="mt-4 grid gap-4">
        <Fieldset title="会社情報">
          <TextInput label="会社ID" onChange={(value) => setField("id", value)} value={form.id} />
          <TextInput label="会社名" onChange={(value) => setField("name", value)} value={form.name} />
          <TextInput label="かな" onChange={(value) => setField("kana", value)} value={form.kana} />
          <TextInput label="エリア" onChange={(value) => setField("area", value)} value={form.area} />
          <TextInput label="港" onChange={(value) => setField("port", value)} value={form.port} />
          <TextInput label="船種" onChange={(value) => setField("vesselType", value)} value={form.vesselType} />
          <TextArea label="キャッチコピー" onChange={(value) => setField("tagline", value)} value={form.tagline} />
          <TextArea label="会社説明" onChange={(value) => setField("description", value)} value={form.description} />
        </Fieldset>

        <Fieldset title="求人条件">
          <TextInput label="給与目安" onChange={(value) => setField("salary", value)} value={form.salary} />
          <TextInput label="休暇" onChange={(value) => setField("vacation", value)} value={form.vacation} />
          <TextInput
            label="休暇日数"
            onChange={(value) => setField("vacationDays", Number(value) || 0)}
            type="number"
            value={String(form.vacationDays)}
          />
          <TextInput label="未経験表記" onChange={(value) => setField("beginner", value)} value={form.beginner} />
          <div className="grid grid-cols-2 gap-2">
            <CheckToggle label="未経験OK" onChange={(value) => setField("beginnerOk", value)} value={form.beginnerOk} />
            <CheckToggle label="個室あり" onChange={(value) => setField("hasPrivateRoom", value)} value={form.hasPrivateRoom} />
            <CheckToggle label="Wi-Fiあり" onChange={(value) => setField("hasWifi", value)} value={form.hasWifi} />
            <CheckToggle label="若手がいる" onChange={(value) => setField("hasYoungCrew", value)} value={form.hasYoungCrew} />
            <CheckToggle label="資格取得支援" onChange={(value) => setField("hasQualificationSupport", value)} value={form.hasQualificationSupport} />
          </div>
          <TextArea
            label="タグ（改行またはカンマ区切り）"
            onChange={(value) => setField("tags", splitLines(value))}
            value={joinLines(form.tags)}
          />
          <TextArea
            label="船内生活（改行区切り）"
            onChange={(value) => setField("onboardLife", splitLines(value))}
            value={joinLines(form.onboardLife)}
          />
          <TextArea
            label="働き方・成長（改行区切り）"
            onChange={(value) => setField("workStyle", splitLines(value))}
            value={joinLines(form.workStyle)}
          />
        </Fieldset>

        <Fieldset title="動画URL">
          {form.videos.map((video, index) => (
            <VideoEditor
              key={`${video.topic}-${index}`}
              index={index}
              onChange={(nextVideo) => {
                const nextVideos = [...form.videos];
                nextVideos[index] = nextVideo;
                setField("videos", nextVideos);
              }}
              video={video}
            />
          ))}
        </Fieldset>

        <Fieldset title="外部リンク">
          <TextInput label="Instagram URL" onChange={(value) => setField("instagramUrl", value)} value={form.instagramUrl} />
          <TextInput label="Instagram 表示名" onChange={(value) => setField("instagramHandle", value)} value={form.instagramHandle} />
          <TextInput label="応募URL" onChange={(value) => setField("applicationUrl", value)} value={form.applicationUrl} />
          <TextInput label="メイン画像URL" onChange={(value) => setField("image", value)} value={form.image} />
        </Fieldset>

        <button
          className="flex h-14 items-center justify-center gap-2 rounded-lg bg-navy-900 text-base font-black text-white"
          disabled={isLoading}
          onClick={onSave}
          type="button"
        >
          <Save className="h-5 w-5" />
          Supabaseに保存
        </button>
      </div>
    </section>
  );
}

function VideoEditor({
  index,
  video,
  onChange,
}: {
  index: number;
  video: CompanyVideo;
  onChange: (video: CompanyVideo) => void;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-sm font-black text-navy-900">動画 {index + 1}</p>
      <div className="mt-3 grid gap-3">
        <label className="grid gap-1">
          <span className="text-xs font-black text-slate-500">種別</span>
          <select
            className="h-12 rounded-lg border border-slate-200 bg-white px-3 text-base font-bold outline-none"
            onChange={(event) =>
              onChange({ ...video, topic: event.target.value as VideoTopic })
            }
            value={video.topic}
          >
            {videoTopics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
        <TextInput label="タイトル" onChange={(value) => onChange({ ...video, title: value })} value={video.title} />
        <TextInput label="動画URL" onChange={(value) => onChange({ ...video, url: value })} value={video.url} />
        <TextInput label="サムネイルURL" onChange={(value) => onChange({ ...video, thumbnail: value })} value={video.thumbnail} />
        <TextInput label="時間" onChange={(value) => onChange({ ...video, duration: value })} value={video.duration} />
      </div>
    </div>
  );
}

function Fieldset({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 rounded-lg border border-slate-200 p-3">
      <h3 className="text-base font-black text-navy-900">{title}</h3>
      {children}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-xs font-black text-slate-500">{label}</span>
      <input
        className="h-12 rounded-lg border border-slate-200 bg-white px-3 text-base font-bold outline-none focus:border-navy-900"
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-xs font-black text-slate-500">{label}</span>
      <textarea
        className="min-h-24 rounded-lg border border-slate-200 bg-white px-3 py-3 text-base font-bold leading-6 outline-none focus:border-navy-900"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    </label>
  );
}

function CheckToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      className={`flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-sm font-black ${
        value
          ? "border-navy-900 bg-navy-900 text-white"
          : "border-slate-200 bg-white text-slate-700"
      }`}
      onClick={() => onChange(!value)}
      type="button"
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
          value ? "border-signal-yellow bg-signal-yellow text-navy-900" : "border-slate-300"
        }`}
      >
        {value ? <Check className="h-3.5 w-3.5" /> : null}
      </span>
      {label}
    </button>
  );
}

function Metric({
  label,
  value,
  yellow = false,
}: {
  label: string;
  value: number;
  yellow?: boolean;
}) {
  return (
    <div className={`rounded-lg p-2 ${yellow ? "bg-signal-yellow/30" : "bg-white"}`}>
      <p className="text-lg font-black text-navy-900">{value}</p>
      <p className="text-[10px] font-black text-slate-500">{label}</p>
    </div>
  );
}
