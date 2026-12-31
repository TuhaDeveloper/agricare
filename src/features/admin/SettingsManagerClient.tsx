"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export interface AdminSettingRow {
  key: string;
  value_text: string | null;
  group_name: string;
}

const SETTING_META: Record<
  string,
  { label: string; hint: string; placeholder?: string; type?: "text" | "toggle" }
> = {
  support_phone: {
    label: "ফোন হেল্পলাইন (support_phone)",
    hint: "সহায়তা পেজ, SEO স্কিমা এবং চ্যাটবটে দেখানো হবে।",
    placeholder: "যেমন: ০১৯৮৬-৯৩৪৫৮৪",
  },
  support_email: {
    label: "ইমেইল সাপোর্ট (support_email)",
    hint: "সহায়তা পেজ, SEO স্কিমা এবং চ্যাটবটে দেখানো হবে।",
    placeholder: "যেমন: support@chashghor.com",
  },
  support_address: {
    label: "অফিস ও ঠিকানা (support_address)",
    hint: "সহায়তা পেজ, SEO স্কিমা এবং চ্যাটবটে দেখানো হবে।",
    placeholder: "যেমন: মহাখালী, ঢাকা",
  },
  announcement_text: {
    label: "ঘোষণা বার্তা (announcement_text)",
    hint: "ওয়েবসাইটের উপরের অ্যানাউন্সমেন্ট টেক্সট।",
  },
  cod_enabled: {
    label: "ক্যাশ অন ডেলিভারি (cod_enabled)",
    hint: "সহায়তা পেজে COD সুবিধা দেখানো হবে কি না।",
    type: "toggle",
  },
  digest_time_dhaka: {
    label: "ডেইলি ডাইজেস্ট সময় (digest_time_dhaka)",
    hint: "অটোমেশন রান হওয়ার সময় (HH:MM, Dhaka time)।",
    placeholder: "08:00",
  },
};

export function SettingsManagerClient({
  initialSettings,
}: {
  initialSettings: AdminSettingRow[];
}) {
  const [settings, setSettings] = useState<AdminSettingRow[]>(initialSettings);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/proxy/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (res.ok) {
        setNotice({
          type: "ok",
          text: "সেটিংস সংরক্ষণ হয়েছে। সহায়তা পেজ, চ্যাটবট ও SEO-তে নতুন তথ্য আপডেট হবে।",
        });
      } else {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        setNotice({
          type: "err",
          text: err.message || "সেটিংস সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
        });
      }
    } catch {
      setNotice({
        type: "err",
        text: "সার্ভারের সাথে সংযোগ পাওয়া যায়নি।",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      {notice ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
            notice.type === "ok"
              ? "border-primary/30 bg-surface-muted text-primary"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-border bg-surface p-5"
      >
        {settings.map((s, idx) => {
          const meta = SETTING_META[s.key];
          return (
            <div key={s.key} className="space-y-1">
              <label
                htmlFor={`setting-${s.key}`}
                className="block text-xs font-bold text-foreground"
              >
                {meta?.label ?? s.key}
              </label>
              {meta?.type === "toggle" ? (
                <select
                  id={`setting-${s.key}`}
                  value={s.value_text ?? "1"}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSettings((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, value_text: val } : x))
                    );
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="1">চালু (Enabled)</option>
                  <option value="0">বন্ধ (Disabled)</option>
                </select>
              ) : (
                <input
                  id={`setting-${s.key}`}
                  value={s.value_text ?? ""}
                  placeholder={meta?.placeholder}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSettings((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, value_text: val } : x))
                    );
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              )}
              {meta?.hint ? (
                <p className="text-[11px] text-foreground-muted">{meta.hint}</p>
              ) : null}
            </div>
          );
        })}
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সেভ করুন"}
        </Button>
      </form>
    </div>
  );
}
