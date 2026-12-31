"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { GuideFaq, GuideSection } from "@/types/content";

export interface AdminGuideRow {
  id: number;
  slug: string;
  title_bn: string;
  summary_bn: string;
  meta_title_bn?: string | null;
  meta_description_bn?: string | null;
  focus_keyword_bn?: string | null;
  keywords_json?: string[] | null;
  key_takeaways_json?: string[] | null;
  category_bn: string;
  cover_image_url?: string | null;
  image_prompt?: string | null;
  image_provider?: string | null;
  content_paragraphs_json?: string[] | null;
  sections_json?: GuideSection[] | null;
  tips_json?: string[] | null;
  faq_json?: GuideFaq[] | null;
  read_time_minutes?: number | null;
  status: "draft" | "approved" | "scheduled" | "published";
  is_ai_generated: boolean;
  published_at?: string | null;
  created_at?: string | null;
}

export interface AutoBlogSettings {
  enabled: boolean;
  frequency: "daily" | "every_2_days" | "weekly";
  run_time: string;
  publish_mode: "draft" | "published";
  image_provider: "auto" | "gemini" | "muse" | "library";
  muse_endpoint: string;
  muse_api_key_set: boolean;
  gemini_api_key_set: boolean;
  default_category: string;
  last_run_at: string | null;
  last_status: string | null;
}

export interface AutoBlogJobRow {
  id: number;
  job_type: string;
  source_urls_json?: string[] | null;
  prompt_version?: string | null;
  model_name?: string | null;
  output_guide_id?: number | null;
  status: string;
  error_message?: string | null;
  created_at?: string | null;
}

type StudioTab = "blogs" | "automation" | "logs";
type StatusFilter = "all" | "published" | "draft" | "ai";

function getImageProviderBadge(provider?: string | null) {
  switch (provider) {
    case "gemini":
      return { label: "Gemini Image", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "muse":
      return { label: "Muse AI", className: "bg-purple-50 text-purple-700 border-purple-200" };
    case "library":
      return { label: "Curated Cover", className: "bg-amber-50 text-amber-800 border-amber-200" };
    default:
      return null;
  }
}

function getSeoScore(g: AdminGuideRow): number {
  let score = 0;
  if (g.title_bn?.trim()) score += 20;
  if (g.meta_title_bn?.trim()) score += 15;
  if (g.meta_description_bn?.trim()) score += 15;
  if (g.focus_keyword_bn?.trim()) score += 15;
  if ((g.key_takeaways_json?.length ?? 0) > 0) score += 15;
  if ((g.faq_json?.length ?? 0) > 0) score += 20;
  return score;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "এখনো চলেনি";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("bn-BD", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function GuidesManagerClient({
  initialGuides,
  initialSettings,
  initialJobs,
}: {
  initialGuides: AdminGuideRow[];
  initialSettings: AutoBlogSettings;
  initialJobs: AutoBlogJobRow[];
}) {
  const [tab, setTab] = useState<StudioTab>("blogs");
  const [guides, setGuides] = useState<AdminGuideRow[]>(initialGuides);
  const [settings, setSettings] = useState<AutoBlogSettings>(initialSettings);
  const [jobs, setJobs] = useState<AutoBlogJobRow[]>(initialJobs);

  const [notice, setNotice] = useState<{ type: "ok" | "err" | "info"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");

  // Auto-blog controls
  const [isTogglingAuto, setIsTogglingAuto] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<number | null>(null);
  const [customTopic, setCustomTopic] = useState("");
  const [customCategory, setCustomCategory] = useState("auto");
  const [museApiKeyInput, setMuseApiKeyInput] = useState("");

  // Manual create modal
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [titleBn, setTitleBn] = useState("");
  const [summaryBn, setSummaryBn] = useState("");
  const [categoryBn, setCategoryBn] = useState("রোগবালাই");
  const [focusKeywordBn, setFocusKeywordBn] = useState("");
  const [content, setContent] = useState("");
  const [tips, setTips] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [isCreating, setIsCreating] = useState(false);

  // Edit modal
  const [editing, setEditing] = useState<AdminGuideRow | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  function flash(type: "ok" | "err" | "info", text: string) {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 5500);
  }

  const stats = useMemo(() => {
    const published = guides.filter((g) => g.status === "published").length;
    const drafts = guides.filter((g) => g.status === "draft").length;
    const aiCount = guides.filter((g) => g.is_ai_generated).length;
    return { total: guides.length, published, drafts, aiCount };
  }, [guides]);

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guides.filter((g) => {
      if (filter === "published" && g.status !== "published") return false;
      if (filter === "draft" && g.status !== "draft") return false;
      if (filter === "ai" && !g.is_ai_generated) return false;
      if (!q) return true;
      return (
        g.title_bn.toLowerCase().includes(q) ||
        g.summary_bn.toLowerCase().includes(q) ||
        (g.focus_keyword_bn ?? "").toLowerCase().includes(q) ||
        g.category_bn.toLowerCase().includes(q)
      );
    });
  }, [guides, search, filter]);

  async function saveAutoBlogSettings(partial: Partial<AutoBlogSettings> & { muse_api_key?: string; clear_muse_api_key?: boolean }) {
    setIsSavingSettings(true);
    try {
      const res = await fetch("/api/admin/proxy/guides/auto-blog/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.autoBlogSettings) {
        setSettings(json.autoBlogSettings);
        setMuseApiKeyInput("");
        return true;
      }
      flash("err", json.message || "সেটিংস সংরক্ষণ করা যায়নি।");
      return false;
    } catch {
      flash("err", "সার্ভারের সাথে সংযোগ পাওয়া যায়নি।");
      return false;
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleToggleAutopilot() {
    setIsTogglingAuto(true);
    const next = !settings.enabled;
    const ok = await saveAutoBlogSettings({ enabled: next });
    setIsTogglingAuto(false);
    if (ok) {
      flash(
        "ok",
        next
          ? `অটো-ব্লগ চালু হয়েছে! সময়সূচি: ${settings.run_time} (Asia/Dhaka)।`
          : "অটো-ব্লগ বন্ধ করা হয়েছে।"
      );
    }
  }

  async function handleSettingsSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await saveAutoBlogSettings({
      enabled: settings.enabled,
      frequency: settings.frequency,
      run_time: settings.run_time,
      publish_mode: settings.publish_mode,
      image_provider: settings.image_provider,
      muse_endpoint: settings.muse_endpoint,
      default_category: settings.default_category,
      ...(museApiKeyInput.trim() ? { muse_api_key: museApiKeyInput.trim() } : {}),
    });
    if (ok) {
      flash("ok", "অটো-ব্লগ ও ইমেজ প্রোভাইডার সেটিংস সংরক্ষণ হয়েছে।");
    }
  }

  async function handleGenerateNow(topicOverride?: string) {
    if (isGenerating) return;
    setIsGenerating(true);
    flash("info", "AI বর্তমান মৌসুম বিশ্লেষণ করে SEO/AEO/GEO ব্লগ ও কভার ছবি তৈরি করছে...");

    try {
      const res = await fetch("/api/admin/proxy/guides/auto-blog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: (topicOverride ?? customTopic).trim() || undefined,
          category_bn: customCategory !== "auto" ? customCategory : undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setGuides((prev) => [json.data as AdminGuideRow, ...prev]);
        if (json.job) {
          setJobs((prev) => [json.job as AutoBlogJobRow, ...prev].slice(0, 15));
        }
        if (json.autoBlogSettings) {
          setSettings(json.autoBlogSettings as AutoBlogSettings);
        }
        setCustomTopic("");
        setTab("blogs");
        flash(
          "ok",
          `নতুন ব্লগ তৈরি হয়েছে (${json.data.status === "published" ? "প্রকাশিত" : "ড্রাফট"})! ${json.imageNote ?? ""}`
        );
      } else {
        flash("err", json.message || "AI ব্লগ তৈরি করতে সমস্যা হয়েছে।");
      }
    } catch {
      flash("err", "সার্ভার টাইমআউট বা সংযোগ সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleRegenerateImage(g: AdminGuideRow) {
    setRegeneratingId(g.id);
    try {
      const res = await fetch(`/api/admin/proxy/guides/${g.id}/regenerate-image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: g.image_prompt || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setGuides((prev) => prev.map((x) => (x.id === g.id ? json.data : x)));
        if (editing?.id === g.id) {
          setEditing(json.data);
        }
        flash("ok", json.note || "কভার ছবি আপডেট হয়েছে।");
      } else {
        flash("err", json.message || "ছবি আপডেট করা যায়নি।");
      }
    } catch {
      flash("err", "ছবি রিজেনারেট করার সময় সমস্যা হয়েছে।");
    } finally {
      setRegeneratingId(null);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setIsCreating(true);
    try {
      const res = await fetch("/api/admin/proxy/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_bn: titleBn,
          summary_bn: summaryBn,
          category_bn: categoryBn,
          focus_keyword_bn: focusKeywordBn || undefined,
          content,
          tips,
          status,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setGuides((prev) => [json.data, ...prev]);
        setTitleBn("");
        setSummaryBn("");
        setFocusKeywordBn("");
        setContent("");
        setTips("");
        setShowCreateForm(false);
        flash("ok", "নতুন গাইড সেভ ও লাইভ সাইটের সাথে সিঙ্ক হয়েছে।");
      } else {
        flash("err", json.message || "গাইড সেভ করা যায়নি।");
      }
    } finally {
      setIsCreating(false);
    }
  }

  async function handleToggleStatus(g: AdminGuideRow) {
    const nextStatus = g.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/proxy/guides/${g.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const json = await res.json();
      setGuides((prev) => prev.map((x) => (x.id === g.id ? json.data : x)));
      flash(
        "ok",
        nextStatus === "published"
          ? "ব্লগটি প্রকাশ করা হয়েছে এবং সাইটে লাইভ হয়েছে।"
          : "ব্লগটি ড্রাফটে সরানো হয়েছে।"
      );
    }
  }

  async function handleDelete(g: AdminGuideRow) {
    if (!window.confirm(`"${g.title_bn}" ব্লগটি মুছে ফেলতে চান?`)) return;
    const res = await fetch(`/api/admin/proxy/guides/${g.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGuides((prev) => prev.filter((x) => x.id !== g.id));
      flash("ok", "ব্লগটি মুছে ফেলা হয়েছে।");
    } else {
      flash("err", "ব্লগটি মোছা যায়নি।");
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setEditSaving(true);
    try {
      const res = await fetch(`/api/admin/proxy/guides/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_bn: editing.title_bn,
          summary_bn: editing.summary_bn,
          meta_title_bn: editing.meta_title_bn,
          meta_description_bn: editing.meta_description_bn,
          focus_keyword_bn: editing.focus_keyword_bn,
          category_bn: editing.category_bn,
          cover_image_url: editing.cover_image_url,
          status: editing.status,
          tips_json: editing.tips_json ?? [],
          key_takeaways_json: editing.key_takeaways_json ?? [],
          sections_json: editing.sections_json ?? [],
          faq_json: editing.faq_json ?? [],
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setGuides((prev) => prev.map((x) => (x.id === editing.id ? json.data : x)));
        setEditing(null);
        flash("ok", "ব্লগ ও SEO/AEO তথ্য আপডেট হয়েছে।");
      } else {
        flash("err", json.message || "আপডেট করা যায়নি।");
      }
    } finally {
      setEditSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Feedback Banner */}
      {notice ? (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            notice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : notice.type === "err"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-primary/25 bg-[#F2F8F3] text-primary"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="বন্ধ করুন"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Top Autopilot Studio Hero Card */}
      <section className="overflow-hidden rounded-2xl bg-[#163829] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  settings.enabled
                    ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/40"
                    : "bg-white/10 text-white/80 ring-1 ring-white/20"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    settings.enabled ? "animate-pulse bg-emerald-300" : "bg-white/50"
                  }`}
                />
                {settings.enabled ? "AI অটোপাইলট চালু আছে" : "AI অটোপাইলট বন্ধ"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/85">
                <Clock className="h-3 w-3" />
                {settings.frequency === "daily"
                  ? "প্রতিদিন"
                  : settings.frequency === "every_2_days"
                    ? "২ দিন পরপর"
                    : "সপ্তাহে ১ বার"}{" "}
                · {settings.run_time} (BD)
              </span>
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              AI অটো-ব্লগ ও SEO/AEO/GEO স্টুডিও
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
              চালু রাখলে বাংলাদেশের বর্তমান মৌসুম, জনপ্রিয় প্রশ্ন ও চাষঘরের পণ্য বিশ্লেষণ করে নিজে থেকেই SEO, AEO, GEO ও সমস্যা-সমাধানভিত্তিক বাংলা ব্লগ ও কভার ছবি তৈরি করবে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isTogglingAuto}
              onClick={() => void handleToggleAutopilot()}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all disabled:opacity-60 sm:text-sm ${
                settings.enabled
                  ? "border border-emerald-300/40 bg-emerald-500/25 text-white hover:bg-emerald-500/35"
                  : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <span
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  settings.enabled ? "bg-emerald-400" : "bg-white/30"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    settings.enabled ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </span>
              <span>{settings.enabled ? "অটো চালু" : "অটো বন্ধ"}</span>
            </button>

            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerateNow()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#FAF7F2] px-5 py-2 text-xs font-bold text-primary shadow-sm transition-all hover:bg-white disabled:opacity-60 sm:text-sm"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{isGenerating ? "তৈরি হচ্ছে..." : "এখনই AI ব্লগ তৈরি করুন"}</span>
            </button>
          </div>
        </div>

        {/* Compact KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-white/65">মোট ব্লগ</p>
            <p className="text-lg font-extrabold text-white">{stats.total}</p>
          </div>
          <div>
            <p className="text-[11px] text-white/65">প্রকাশিত</p>
            <p className="text-lg font-extrabold text-emerald-300">{stats.published}</p>
          </div>
          <div>
            <p className="text-[11px] text-white/65">AI লেখা / ড্রাফট</p>
            <p className="text-lg font-extrabold text-[#F5D061]">
              {stats.aiCount} / {stats.drafts}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-white/65">সর্বশেষ রান</p>
            <p className="truncate text-xs font-bold text-white/90 sm:text-sm">
              {formatDateTime(settings.last_run_at)}
            </p>
          </div>
        </div>
      </section>

      {/* Tabs + Manual Create Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-border bg-surface p-1">
          {[
            { id: "blogs" as const, label: `সব ব্লগ (${guides.length})`, icon: CheckCircle2 },
            { id: "automation" as const, label: "AI সেটিংস ও ইমেজ", icon: Settings2 },
            { id: "logs" as const, label: `হিস্ট্রি (${jobs.length})`, icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? "bg-primary text-on-primary shadow-xs"
                    : "text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          onClick={() => {
            setTab("blogs");
            setShowCreateForm((v) => !v);
          }}
          className="rounded-full"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>ম্যানুয়াল ব্লগ</span>
        </Button>
      </div>

      {/* TAB 1: ALL BLOGS */}
      {tab === "blogs" ? (
        <div className="space-y-4">
          {showCreateForm ? (
            <form
              onSubmit={handleCreate}
              className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-foreground">
                  নতুন ম্যানুয়াল ব্লগ লিখুন
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-foreground-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  placeholder="শিরোনাম (বাংলা) *"
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm sm:col-span-2"
                />
                <select
                  value={categoryBn}
                  onChange={(e) => setCategoryBn(e.target.value)}
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="রোগবালাই">রোগবালাই</option>
                  <option value="মাটি ও সার">মাটি ও সার</option>
                  <option value="ছাদবাগান">ছাদবাগান</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={summaryBn}
                  onChange={(e) => setSummaryBn(e.target.value)}
                  placeholder="সংক্ষিপ্ত সারসংক্ষেপ (বাংলা) *"
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm sm:col-span-2"
                />
                <input
                  value={focusKeywordBn}
                  onChange={(e) => setFocusKeywordBn(e.target.value)}
                  placeholder="ফোকাস কীওয়ার্ড (SEO)"
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <textarea
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="অনুচ্ছেদসমূহ (প্রতি লাইনে একটি) *"
                className="w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
              <textarea
                rows={2}
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder="দ্রুত টিপস (প্রতি লাইনে একটি)"
                className="w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="published">এখনই প্রকাশ করুন</option>
                  <option value="draft">ড্রাফট হিসেবে রাখুন</option>
                </select>
                <Button type="submit" variant="primary" disabled={isCreating}>
                  {isCreating ? "সেভ হচ্ছে..." : "ব্লগ সেভ করুন"}
                </Button>
              </div>
            </form>
          ) : null}

          {/* Quick Search & Filter */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="শিরোনাম, কীওয়ার্ড বা ক্যাটাগরি দিয়ে খুঁজুন..."
                className="h-9.5 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all" as const, label: "সব" },
                { id: "published" as const, label: "প্রকাশিত" },
                { id: "draft" as const, label: "ড্রাফট" },
                { id: "ai" as const, label: "AI লেখা" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    filter === pill.id
                      ? "border-primary bg-primary text-on-primary"
                      : "border-border bg-background text-foreground-muted hover:border-primary/40"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Guide Cards */}
          <div className="space-y-3">
            {filteredGuides.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-foreground-muted">
                কোনো ব্লগ পাওয়া যায়নি। উপরের <strong>&ldquo;এখনই AI ব্লগ তৈরি করুন&rdquo;</strong> বাটনে ক্লিক করে প্রথম ব্লগ তৈরি করুন!
              </div>
            ) : (
              filteredGuides.map((g) => {
                const imgBadge = getImageProviderBadge(g.image_provider);
                const seoScore = getSeoScore(g);
                return (
                  <article
                    key={g.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-shadow hover:shadow-md md:flex-row md:items-center"
                  >
                    {/* Cover Thumbnail */}
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-border/70 bg-surface-muted md:h-24 md:w-36">
                      <Image
                        src={g.cover_image_url || "/images/guide-rooftop-chili.jpg"}
                        alt={g.title_bn}
                        fill
                        sizes="(max-width: 767px) 100vw, 144px"
                        className="object-cover"
                        unoptimized={Boolean(g.cover_image_url?.startsWith("http"))}
                      />
                    </div>

                    {/* Content Summary */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-bold text-primary">
                          {g.category_bn}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            g.status === "published"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {g.status === "published" ? "প্রকাশিত" : "ড্রাফট"}
                        </span>
                        {g.is_ai_generated ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-[#F2F8F3] px-2 py-0.5 text-[11px] font-semibold text-primary">
                            <Sparkles className="h-2.5 w-2.5" /> AI
                          </span>
                        ) : null}
                        {imgBadge ? (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${imgBadge.className}`}
                          >
                            {imgBadge.label}
                          </span>
                        ) : null}
                        <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-bold text-foreground-muted">
                          SEO/AEO: {seoScore}%
                        </span>
                      </div>

                      <h2 className="line-clamp-1 text-base font-extrabold text-foreground">
                        {g.title_bn}
                      </h2>
                      <p className="line-clamp-2 text-xs text-foreground-muted">
                        {g.summary_bn}
                      </p>
                      {g.focus_keyword_bn ? (
                        <p className="text-[11px] font-medium text-primary/90">
                          ফোকাস কীওয়ার্ড: <span className="font-bold">{g.focus_keyword_bn}</span>
                        </p>
                      ) : null}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:flex-col md:items-end">
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant={g.status === "published" ? "outline" : "primary"}
                          size="sm"
                          onClick={() => void handleToggleStatus(g)}
                        >
                          {g.status === "published" ? "ড্রাফট করুন" : "প্রকাশ করুন"}
                        </Button>
                        {g.status === "published" ? (
                          <Link
                            href={`/guides/${g.slug}`}
                            target="_blank"
                            title="লাইভ পেজ দেখুন"
                            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-border bg-background text-foreground-muted transition-colors hover:border-primary/40 hover:text-primary"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={regeneratingId === g.id}
                          onClick={() => void handleRegenerateImage(g)}
                          title="কভার ছবি নতুন করে তৈরি করুন"
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground-muted transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                        >
                          {regeneratingId === g.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <RefreshCw className="h-3 w-3" />
                          )}
                          <span>ছবি</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(g)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground-muted transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>এডিট</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(g)}
                          title="মুছে ফেলুন"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-red-600/80 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 2: AI AUTOMATION & IMAGE SETTINGS */}
      {tab === "automation" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Schedule & Provider Form */}
          <form
            onSubmit={handleSettingsSubmit}
            className="space-y-5 rounded-2xl border border-border bg-surface p-5 lg:col-span-8 sm:p-6"
          >
            <div>
              <h2 className="text-lg font-extrabold text-foreground">
                অটোমেটিক ব্লগ শিডিউল ও ইমেজ কানেকশন
              </h2>
              <p className="text-xs text-foreground-muted">
                এখানে অন করে রাখলে Laravel scheduler (`app:run-auto-blog`) নির্ধারিত সময়ে নিজে থেকেই ব্লগ তৈরি করে রাখবে।
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">
                  ব্লগ তৈরির ফ্রিকোয়েন্সি
                </label>
                <select
                  value={settings.frequency}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      frequency: e.target.value as AutoBlogSettings["frequency"],
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="daily">প্রতিদিন (১টি ব্লগ)</option>
                  <option value="every_2_days">২ দিন পরপর</option>
                  <option value="weekly">সপ্তাহে ১ বার</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">
                  রান হওয়ার সময় (বাংলাদেশ সময়)
                </label>
                <input
                  type="time"
                  value={settings.run_time}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, run_time: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">
                  পাবলিশ মোড
                </label>
                <select
                  value={settings.publish_mode}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      publish_mode: e.target.value as "draft" | "published",
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="draft">আগে ড্রাফট রাখুন (নিরাপদ রিভিউ)</option>
                  <option value="published">সরাসরি লাইভ পাবলিশ করুন (১০০% অটো)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">
                  ডিফল্ট ক্যাটাগরি
                </label>
                <select
                  value={settings.default_category}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, default_category: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="auto">AI নিজেই মৌসুম বুঝে বাছাই করবে</option>
                  <option value="রোগবালাই">রোগবালাই</option>
                  <option value="মাটি ও সার">মাটি ও সার</option>
                  <option value="ছাদবাগান">ছাদবাগান</option>
                </select>
              </div>
            </div>

            {/* Image Generation Provider Section */}
            <div className="space-y-3 rounded-xl border border-border bg-[#FAF8F3] p-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-extrabold text-foreground">
                  কভার ছবি জেনারেশন প্রোভাইডার
                </h3>
              </div>

              <select
                value={settings.image_provider}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    image_provider: e.target.value as AutoBlogSettings["image_provider"],
                  }))
                }
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
              >
                <option value="auto">Auto (প্রথমে Gemini → Muse AI → কিউরেটেড বাগান ছবি)</option>
                <option value="gemini">শুধু Gemini Image (কোটা শেষ হলে ব্যাকআপ ছবি)</option>
                <option value="muse">Muse AI / Custom Image API (নিচে কানেক্ট করুন)</option>
                <option value="library">কিউরেটেড বাগান ইমেজ লাইব্রেরি (দ্রুত ও ফ্রি)</option>
              </select>

              <p className="text-[11px] leading-relaxed text-foreground-muted">
                নোট: Gemini টেক্সট কী স্ট্যাটাস:{" "}
                <strong className={settings.gemini_api_key_set ? "text-emerald-700" : "text-red-600"}>
                  {settings.gemini_api_key_set ? "কানেক্টেড" : "সেট করা নেই"}
                </strong>
                । ফ্রি টিয়ারে Gemini Image জেনারেশনে কোটা (`429`) সীমা থাকতে পারে; সেক্ষেত্রে বিলিং চালু করলে অটো কাজ করবে অথবা নিচে Muse AI / Custom API কানেক্ট করতে পারবেন।
              </p>

              <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">
                    Muse AI / Custom API Endpoint
                  </label>
                  <input
                    value={settings.muse_endpoint}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, muse_endpoint: e.target.value }))
                    }
                    placeholder="https://api.example.com/v1/images/generations"
                    className="h-9.5 w-full rounded-lg border border-border bg-surface px-3 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">
                    Muse AI API Key{" "}
                    {settings.muse_api_key_set ? (
                      <span className="text-emerald-700">(সেট করা আছে)</span>
                    ) : null}
                  </label>
                  <input
                    type="password"
                    value={museApiKeyInput}
                    onChange={(e) => setMuseApiKeyInput(e.target.value)}
                    placeholder={
                      settings.muse_api_key_set
                        ? "নতুন কী দিলে বদলে যাবে"
                        : "Bearer API Key লিখুন"
                    }
                    className="h-9.5 w-full rounded-lg border border-border bg-surface px-3 text-xs"
                  />
                </div>
              </div>
              {settings.muse_api_key_set ? (
                <button
                  type="button"
                  onClick={() => void saveAutoBlogSettings({ clear_muse_api_key: true })}
                  className="cursor-pointer text-[11px] font-semibold text-red-600 hover:underline"
                >
                  সংরক্ষিত Muse AI Key মুছে ফেলুন
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-foreground-muted">
                সর্বশেষ স্ট্যাটাস: {settings.last_status || "এখনো রান হয়নি"}
              </p>
              <Button type="submit" variant="primary" disabled={isSavingSettings}>
                {isSavingSettings ? "সেভ হচ্ছে..." : "অটোমেশন সেটিংস সেভ করুন"}
              </Button>
            </div>
          </form>

          {/* Right: Custom Topic Quick Generator */}
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 lg:col-span-4 sm:p-6">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F8F3] px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <Sparkles className="h-3 w-3" /> কাস্টম জেনারেটর
              </span>
              <h3 className="text-base font-extrabold text-foreground">
                নির্দিষ্ট বিষয়ে এখনই লিখুন
              </h3>
              <p className="text-xs text-foreground-muted">
                খালি রাখলে AI নিজেই আজকের মৌসুম ও ট্রেন্ড অনুযায়ী সেরা বিষয় বাছাই করবে।
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                rows={3}
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="যেমন: শীতকালে ছাদে টমেটো গাছের পাতা কুঁকড়ানো ও জৈব প্রতিকার..."
                className="w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="auto">ক্যাটাগরি: অটো</option>
                <option value="রোগবালাই">রোগবালাই</option>
                <option value="মাটি ও সার">মাটি ও সার</option>
                <option value="ছাদবাগান">ছাদবাগান</option>
              </select>
              <Button
                type="button"
                variant="primary"
                disabled={isGenerating}
                onClick={() => void handleGenerateNow()}
                className="w-full rounded-full"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>{isGenerating ? "AI লিখছে..." : "SEO/AEO/GEO ব্লগ তৈরি করুন"}</span>
              </Button>
            </div>

            <div className="rounded-xl border border-[#EDE3CE] bg-[#FBF7EE] p-3.5 text-[11px] leading-relaxed text-[#7A5416]">
              <strong>Cron সেটআপ (হোস্টিং/সার্ভার):</strong> অটোমেটিক চলার জন্য সার্ভারে Laravel scheduler চালু রাখুন:
              <code className="mt-1 block rounded bg-white/80 px-2 py-1 text-[10px] text-foreground">
                * * * * * php artisan schedule:run
              </code>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: GENERATION LOGS */}
      {tab === "logs" ? (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-[#FAF8F3] text-foreground-muted">
              <tr>
                <th className="px-4 py-3 font-bold">সময়</th>
                <th className="px-4 py-3 font-bold">মডেল</th>
                <th className="px-4 py-3 font-bold">সোর্স / মৌসুম</th>
                <th className="px-4 py-3 font-bold">স্ট্যাটাস</th>
                <th className="px-4 py-3 font-bold">নোট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-foreground-muted">
                    এখনো কোনো AI ব্লগ রান হয়নি।
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-surface-tint">
                    <td className="px-4 py-3 whitespace-nowrap text-foreground-muted">
                      {formatDateTime(job.created_at)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">
                      {job.model_name || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {job.source_urls_json?.[0] || job.job_type}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          job.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-muted">
                      {job.error_message || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* EDIT MODAL */}
      {editing ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-foreground">
                ব্লগ ও SEO/AEO এডিট করুন
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-foreground-muted hover:bg-surface-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold">শিরোনাম</label>
                  <input
                    required
                    value={editing.title_bn}
                    onChange={(e) =>
                      setEditing({ ...editing, title_bn: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold">ক্যাটাগরি</label>
                  <select
                    value={editing.category_bn}
                    onChange={(e) =>
                      setEditing({ ...editing, category_bn: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  >
                    <option value="রোগবালাই">রোগবালাই</option>
                    <option value="মাটি ও সার">মাটি ও সার</option>
                    <option value="ছাদবাগান">ছাদবাগান</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">সারসংক্ষেপ (AEO Intro)</label>
                <textarea
                  rows={2}
                  value={editing.summary_bn}
                  onChange={(e) =>
                    setEditing({ ...editing, summary_bn: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold">SEO Meta Title</label>
                  <input
                    value={editing.meta_title_bn ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, meta_title_bn: e.target.value })
                    }
                    className="h-9.5 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold">Focus Keyword</label>
                  <input
                    value={editing.focus_keyword_bn ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, focus_keyword_bn: e.target.value })
                    }
                    className="h-9.5 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.meta_description_bn ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, meta_description_bn: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">কভার ছবির URL</label>
                <div className="flex gap-2">
                  <input
                    value={editing.cover_image_url ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, cover_image_url: e.target.value })
                    }
                    className="h-9.5 flex-1 rounded-lg border border-border bg-background px-3 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={regeneratingId === editing.id}
                    onClick={() => void handleRegenerateImage(editing)}
                  >
                    {regeneratingId === editing.id ? "তৈরি হচ্ছে..." : "রিজেনারেট"}
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">এক নজরে সমাধান (প্রতি লাইনে একটি)</label>
                <textarea
                  rows={2}
                  value={(editing.key_takeaways_json ?? []).join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      key_takeaways_json: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">দ্রুত টিপস (প্রতি লাইনে একটি)</label>
                <textarea
                  rows={2}
                  value={(editing.tips_json ?? []).join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tips_json: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as AdminGuideRow["status"],
                    })
                  }
                  className="h-9.5 rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="published">প্রকাশিত</option>
                  <option value="draft">ড্রাফট</option>
                </select>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    বাতিল
                  </Button>
                  <Button type="submit" variant="primary" disabled={editSaving}>
                    {editSaving ? "সেভ হচ্ছে..." : "পরিবর্তন সেভ করুন"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
