"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ImageUploadField } from "@/features/admin/ImageUploadField";

export interface AdminBannerRow {
  id: number;
  key: string;
  badge_text: string | null;
  title_bn: string;
  subtitle_bn: string | null;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  image_url: string;
}

export interface AdminTestimonialRow {
  id: number;
  name_bn: string;
  location_bn: string;
  rating: number;
  quote_bn: string;
}

export interface AdminFaqRow {
  id: number;
  question_bn: string;
  answer_bn: string;
}

export function BannersManagerClient({
  initialBanners,
  initialTestimonials,
  initialFaqs,
}: {
  initialBanners: AdminBannerRow[];
  initialTestimonials: AdminTestimonialRow[];
  initialFaqs: AdminFaqRow[];
}) {
  const [banners, setBanners] = useState<AdminBannerRow[]>(initialBanners);
  const [testimonials, setTestimonials] =
    useState<AdminTestimonialRow[]>(initialTestimonials);
  const [faqs, setFaqs] = useState<AdminFaqRow[]>(initialFaqs);
  const [notice, setNotice] = useState<string | null>(null);

  const [tName, setTName] = useState("");
  const [tLocation, setTLocation] = useState("");
  const [tQuote, setTQuote] = useState("");

  const [fQuestion, setFQuestion] = useState("");
  const [fAnswer, setFAnswer] = useState("");

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  }

  async function handleSaveBanner(b: AdminBannerRow) {
    const res = await fetch(`/api/admin/proxy/banners/${b.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    });
    if (res.ok) {
      flash(`Banner "${b.key}" updated and synced to homepage.`);
    }
  }

  async function handleAddTestimonial(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name_bn: tName,
        location_bn: tLocation,
        rating: 5,
        quote_bn: tQuote,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setTestimonials((prev) => [...prev, json.data]);
      setTName("");
      setTLocation("");
      setTQuote("");
      flash("Testimonial added.");
    }
  }

  async function handleDeleteTestimonial(id: number) {
    const res = await fetch(`/api/admin/proxy/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((x) => x.id !== id));
      flash("Testimonial removed.");
    }
  }

  async function handleAddFaq(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question_bn: fQuestion,
        answer_bn: fAnswer,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setFaqs((prev) => [...prev, json.data]);
      setFQuestion("");
      setFAnswer("");
      flash("FAQ added.");
    }
  }

  async function handleDeleteFaq(id: number) {
    const res = await fetch(`/api/admin/proxy/faqs/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFaqs((prev) => prev.filter((x) => x.id !== id));
      flash("FAQ removed.");
    }
  }

  return (
    <div className="space-y-8">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      {/* Banners */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Homepage Banners</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {banners.map((b, idx) => (
            <div
              key={b.id}
              className="space-y-3 rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="rounded-full bg-surface-muted px-3 py-0.5 text-xs font-bold uppercase text-primary">
                  {b.key}
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Badge Text</label>
                <input
                  value={b.badge_text ?? ""}
                  onChange={(e) =>
                    setBanners((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, badge_text: e.target.value } : x
                      )
                    )
                  }
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Headline *</label>
                <input
                  value={b.title_bn}
                  onChange={(e) =>
                    setBanners((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, title_bn: e.target.value } : x
                      )
                    )
                  }
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Subtitle</label>
                <textarea
                  rows={2}
                  value={b.subtitle_bn ?? ""}
                  onChange={(e) =>
                    setBanners((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, subtitle_bn: e.target.value } : x
                      )
                    )
                  }
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Primary CTA</label>
                  <input
                    value={b.primary_cta_label ?? ""}
                    onChange={(e) =>
                      setBanners((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, primary_cta_label: e.target.value } : x
                        )
                      )
                    }
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Primary Link</label>
                  <input
                    value={b.primary_cta_href ?? ""}
                    onChange={(e) =>
                      setBanners((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, primary_cta_href: e.target.value } : x
                        )
                      )
                    }
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Banner Image"
                value={b.image_url}
                onChange={(url) =>
                  setBanners((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, image_url: url } : x))
                  )
                }
              />

              <Button
                variant="primary"
                size="sm"
                onClick={() => void handleSaveBanner(b)}
              >
                Save Banner
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Customer Testimonials</h2>
        <form
          onSubmit={handleAddTestimonial}
          className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-4"
        >
          <input
            required
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Name (Bangla) *"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={tLocation}
            onChange={(e) => setTLocation(e.target.value)}
            placeholder="Location (e.g. ঢাকা) *"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            placeholder="Review quote *"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <Button type="submit" variant="primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Testimonial</span>
          </Button>
        </form>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-4 text-sm"
            >
              <p className="text-foreground-muted">“{t.quote_bn}”</p>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <div>
                  <p className="font-bold text-foreground">{t.name_bn}</p>
                  <p className="text-xs text-foreground-muted">{t.location_bn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteTestimonial(t.id)}
                  className="rounded p-1 text-danger hover:bg-danger/10"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions</h2>
        <form
          onSubmit={handleAddFaq}
          className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-3"
        >
          <input
            required
            value={fQuestion}
            onChange={(e) => setFQuestion(e.target.value)}
            placeholder="Question (Bangla) *"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            required
            value={fAnswer}
            onChange={(e) => setFAnswer(e.target.value)}
            placeholder="Answer (Bangla) *"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <Button type="submit" variant="primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </Button>
        </form>

        <div className="space-y-2">
          {faqs.map((f) => (
            <div
              key={f.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface p-4"
            >
              <div>
                <p className="font-bold text-foreground">{f.question_bn}</p>
                <p className="mt-1 text-xs text-foreground-muted">{f.answer_bn}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteFaq(f.id)}
                className="rounded p-1 text-danger hover:bg-danger/10"
                aria-label="Delete FAQ"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
