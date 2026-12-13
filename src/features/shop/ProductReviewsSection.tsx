"use client";

import { Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { ProductReview } from "@/types/content";

interface ProductReviewsSectionProps {
  slug: string;
  initialReviews?: ProductReview[];
}

/**
 * Customer product reviews list and review submission form.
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
      className="grid grid-cols-1 gap-6 rounded-lg border border-border bg-surface p-5 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-7">
        <h2 id="product-reviews-heading" className="text-lg font-bold text-foreground">
          গ্রাহক রিভিউ
        </h2>

        {initialReviews.length === 0 ? (
          <p className="text-sm text-foreground-muted">
            এই পণ্যে এখনো কোনো প্রকাশিত রিভিউ নেই। প্রথম রিভিউটি আপনিই লিখুন।
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {initialReviews.map((review) => (
              <li key={review.id} className="space-y-1.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {review.reviewerName}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                </div>
                <p className="text-sm text-foreground-muted">{review.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-lg border border-border bg-background p-4 lg:col-span-5"
      >
        <h3 className="text-sm font-bold text-foreground">রিভিউ লিখুন</h3>

        <div>
          <label
            htmlFor="review-name"
            className="mb-1 block text-xs font-medium text-foreground"
          >
            আপনার নাম *
          </label>
          <input
            id="review-name"
            required
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="যেমন: সাকিব আহমেদ"
            className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="review-rating"
            className="mb-1 block text-xs font-medium text-foreground"
          >
            রেটিং
          </label>
          <select
            id="review-rating"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm"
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
            className="mb-1 block text-xs font-medium text-foreground"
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
            className="w-full rounded-md border border-border bg-surface p-2.5 text-sm"
          />
        </div>

        {feedback ? (
          <p className="text-xs font-medium text-primary">{feedback}</p>
        ) : null}

        <Button type="submit" variant="primary" size="sm" disabled={submitting}>
          {submitting ? "জমা হচ্ছে..." : "রিভিউ জমা দিন"}
        </Button>
      </form>
    </section>
  );
}
