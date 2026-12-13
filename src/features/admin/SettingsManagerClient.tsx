"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export interface AdminSettingRow {
  key: string;
  value_text: string | null;
  group_name: string;
}

export function SettingsManagerClient({
  initialSettings,
}: {
  initialSettings: AdminSettingRow[];
}) {
  const [settings, setSettings] = useState<AdminSettingRow[]>(initialSettings);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    if (res.ok) {
      setNotice("Settings saved successfully.");
      window.setTimeout(() => setNotice(null), 3000);
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-border bg-surface p-5"
      >
        {settings.map((s, idx) => (
          <div key={s.key}>
            <label className="mb-1 block text-xs font-bold uppercase text-foreground-muted">
              {s.key}
            </label>
            <input
              value={s.value_text ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                setSettings((prev) =>
                  prev.map((x, i) => (i === idx ? { ...x, value_text: val } : x))
                );
              }}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
            />
          </div>
        ))}
        <Button type="submit" variant="primary">
          Save Settings
        </Button>
      </form>
    </div>
  );
}
