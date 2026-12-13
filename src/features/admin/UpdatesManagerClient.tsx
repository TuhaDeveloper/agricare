"use client";

import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export interface AdminUpdateRow {
  id: number;
  source_name: string;
  title_bn: string;
  summary_bn: string;
  practical_takeaway_bn: string;
  published_at: string;
}

export function UpdatesManagerClient({
  initialUpdates,
}: {
  initialUpdates: AdminUpdateRow[];
}) {
  const [updates, setUpdates] = useState<AdminUpdateRow[]>(initialUpdates);
  const [showForm, setShowForm] = useState(false);
  const [sourceName, setSourceName] = useState("FAO");
  const [titleBn, setTitleBn] = useState("");
  const [summaryBn, setSummaryBn] = useState("");
  const [whatChanged, setWhatChanged] = useState("");
  const [whoAffects, setWhoAffects] = useState("ছাদবাগানী ও ক্ষুদ্র কৃষক");
  const [takeaway, setTakeaway] = useState("");

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/updates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_name: sourceName,
        title_bn: titleBn,
        summary_bn: summaryBn,
        what_changed_bn: whatChanged,
        who_it_affects_bn: whoAffects,
        practical_takeaway_bn: takeaway,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setUpdates((prev) => [json.data, ...prev]);
      setTitleBn("");
      setSummaryBn("");
      setWhatChanged("");
      setTakeaway("");
      setShowForm(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Digest Update</span>
        </Button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-border bg-surface p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="FAO">FAO</option>
              <option value="CGIAR">CGIAR</option>
              <option value="DAE">DAE</option>
              <option value="BAMIS">BAMIS</option>
            </select>
            <input
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="Title (Bangla) *"
              className="h-10 rounded-lg border border-border bg-background px-3 text-sm sm:col-span-2"
            />
          </div>
          <input
            required
            value={summaryBn}
            onChange={(e) => setSummaryBn(e.target.value)}
            placeholder="Summary (Bangla) *"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={whatChanged}
            onChange={(e) => setWhatChanged(e.target.value)}
            placeholder="What changed *"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={whoAffects}
            onChange={(e) => setWhoAffects(e.target.value)}
            placeholder="Who it affects *"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={takeaway}
            onChange={(e) => setTakeaway(e.target.value)}
            placeholder="Practical takeaway *"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <Button type="submit" variant="primary">
            Publish Update
          </Button>
        </form>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {updates.map((u) => (
          <div
            key={u.id}
            className="space-y-2 rounded-xl border border-border bg-surface p-4"
          >
            <span className="inline-flex rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-on-primary">
              {u.source_name}
            </span>
            <h2 className="font-bold text-foreground">{u.title_bn}</h2>
            <p className="text-xs text-foreground-muted">{u.summary_bn}</p>
            <p className="rounded bg-surface-muted p-2 text-xs text-foreground">
              <strong>Takeaway:</strong> {u.practical_takeaway_bn}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
