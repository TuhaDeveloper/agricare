"use client";

import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export interface AdminGuideRow {
  id: number;
  slug: string;
  title_bn: string;
  summary_bn: string;
  category_bn: string;
  status: "draft" | "approved" | "scheduled" | "published";
  is_ai_generated: boolean;
}

export function GuidesManagerClient({
  initialGuides,
}: {
  initialGuides: AdminGuideRow[];
}) {
  const [guides, setGuides] = useState<AdminGuideRow[]>(initialGuides);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [titleBn, setTitleBn] = useState("");
  const [summaryBn, setSummaryBn] = useState("");
  const [categoryBn, setCategoryBn] = useState("রোগবালাই");
  const [content, setContent] = useState("");
  const [tips, setTips] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/guides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title_bn: titleBn,
        summary_bn: summaryBn,
        category_bn: categoryBn,
        content,
        tips,
        status,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setGuides((prev) => [json.data, ...prev]);
      setTitleBn("");
      setSummaryBn("");
      setContent("");
      setTips("");
      setShowForm(false);
      flash("Guide saved and synced.");
    }
  }

  async function handleToggle(g: AdminGuideRow) {
    const nextStatus = g.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/proxy/guides/${g.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const json = await res.json();
      setGuides((prev) => prev.map((x) => (x.id === g.id ? json.data : x)));
      flash("Guide status updated and synced with the live site.");
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Guide</span>
        </Button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-border bg-surface p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="Title (Bangla) *"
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
          <input
            required
            value={summaryBn}
            onChange={(e) => setSummaryBn(e.target.value)}
            placeholder="Summary (Bangla) *"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paragraphs (one per line) *"
            className="w-full rounded-lg border border-border bg-background p-3 text-sm"
          />
          <textarea
            rows={2}
            value={tips}
            onChange={(e) => setTips(e.target.value)}
            placeholder="Quick tips (one per line)"
            className="w-full rounded-lg border border-border bg-background p-3 text-sm"
          />
          <div className="flex items-center justify-between">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published")}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="published">Publish Now</option>
              <option value="draft">Save as Draft</option>
            </select>
            <Button type="submit" variant="primary">
              Save Guide
            </Button>
          </div>
        </form>
      ) : null}

      <div className="space-y-3">
        {guides.map((g) => (
          <div
            key={g.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {g.category_bn}
                </span>
                {g.is_ai_generated ? (
                  <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-foreground-muted">
                    AI Draft
                  </span>
                ) : null}
                <span className="text-xs font-semibold text-foreground-muted">
                  Status: {g.status}
                </span>
              </div>
              <h2 className="font-bold text-foreground">{g.title_bn}</h2>
              <p className="text-xs text-foreground-muted">{g.summary_bn}</p>
            </div>
            <Button
              variant={g.status === "published" ? "outline" : "primary"}
              size="sm"
              onClick={() => void handleToggle(g)}
              className="shrink-0"
            >
              {g.status === "published" ? "Move to Draft" : "Publish"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
