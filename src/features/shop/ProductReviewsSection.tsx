"use client";

import { Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { ProductReview } from "@/types/content";

interface ProductReviewsSectionProps {
  slug: string;
  initialReviews?: ProductReview[];
}

/**
 * Customer product reviews list and pill-styled review submission form.
 */
export function ProductReviewsSection({
  slug,
  initialReviews = [],
}: ProductReviewsSectionProps) {
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(slug)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reviewerName,
            rating,
            comment,
          }),
        }
      );
      const data = (await res.json()) as { message?: string };
      setFeedback(
        data.message ??
          "আপনার রিভিউ জমা হয়েছে। অনুমোদনের পর এটি প্রদর্শিত হবে।"
      );
      if (res.ok) {
        setReviewerName("");
        setComment("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="product-reviews-heading"
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6 lg:flex-row lg:items-start lg:gap-8"
    >
      <div className="min-w-0 flex-1 space-y-4">
        <div>
          <p className="text-xs font-semibold text-accent-warm">গ্রাহকদের মতামত</p>
          <h2
            id="product-reviews-heading"
            className="mt-0.5 text-xl font-extrabold text-foreground"
          >
            গ্রাহক রিভিউ
          </h2>
        </div>

        {initialReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-tint p-6 text-sm text-foreground-muted">
            এই পণ্যে এখনো কোনো প্রকাশিত রিভিউ নেই। প্রথম রিভিউটি আপনিই লিখুন।
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {initialReviews.map((review) => (
              <li key={review.id} className="space-y-1.5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-primary"
                      aria-hidden="true"
                    >
                      {review.reviewerName.trim().charAt(0) || "গ"}
                    </span>
                    <span className="text-sm font-bold text-foreground">
                      {review.reviewerName}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>
                <p className="pl-10.5 text-sm leading-relaxed text-foreground-muted">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full space-y-3.5 rounded-2xl border border-border bg-surface-tint p-5 lg:w-96 lg:shrink-0"
      >
        <h3 className="text-base font-extrabold text-foreground">রিভিউ লিখুন</h3>

        <div>
          <label
            htmlFor="review-name"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            আপনার নাম *
          </label>
          <input
            id="review-name"
            required
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="যেমন: সাকিব আহমেদ"
            className="h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="review-rating"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            রেটিং
          </label>
          <select
            id="review-rating"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="h-10 w-full cursor-pointer rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground focus:border-primary/50 focus:outline-none"
          >
            <option value={5}>৫ স্টার (চমৎকার)</option>
            <option value={4}>৪ স্টার (ভালো)</option>
            <option value={3}>৩ স্টার (মোটামুটি)</option>
            <option value={2}>২ স্টার</option>
            <option value={1}>১ স্টার</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="review-comment"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            মতামত *
          </label>
          <textarea
            id="review-comment"
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="পণ্যটি ব্যবহারের অভিজ্ঞতা লিখুন..."
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
          />
        </div>

        {feedback ? (
          <p className="rounded-xl bg-[#EAF4ED] px-3 py-2 text-xs font-semibold text-primary">
            {feedback}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-6 py-2 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {submitting ? "জমা হচ্ছে..." : "রিভিউ জমা দিন"}
        </button>
      </form>
    </section>
  );
}
