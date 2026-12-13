"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export interface AdminReviewRow {
  id: number;
  reviewer_name: string;
  rating: number;
  comment_bn: string;
  status: "pending" | "approved" | "hidden";
  product?: { name_bn: string; slug: string };
}

export function ReviewsManagerClient({
  initialReviews,
}: {
  initialReviews: AdminReviewRow[];
}) {
  const [reviews, setReviews] = useState<AdminReviewRow[]>(initialReviews);
  const [notice, setNotice] = useState<string | null>(null);

  async function updateStatus(id: number, status: "approved" | "hidden") {
    const res = await fetch(`/api/admin/proxy/reviews/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const json = await res.json();
      setReviews((prev) => prev.map((r) => (r.id === id ? json.data : r)));
      setNotice("Review status updated.");
      window.setTimeout(() => setNotice(null), 2500);
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-foreground-muted">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-foreground">{r.reviewer_name}</span>
                  <span className="text-amber-500">★ {r.rating}</span>
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 font-semibold text-primary">
                    {r.status}
                  </span>
                </div>
                <p className="text-xs font-semibold text-foreground-muted">
                  Product: {r.product?.name_bn ?? "—"}
                </p>
                <p className="text-sm text-foreground">{r.comment_bn}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status !== "approved" ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void updateStatus(r.id, "approved")}
                  >
                    Approve
                  </Button>
                ) : null}
                {r.status !== "hidden" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void updateStatus(r.id, "hidden")}
                  >
                    Hide
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
