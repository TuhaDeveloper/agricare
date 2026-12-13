"use client";

import { Plus } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatBdtPrice } from "@/lib/format";

export interface ReturnRow {
  id: number;
  return_number: string;
  order_id: number;
  type: "return" | "exchange";
  reason: string;
  status: string;
  refund_amount_bdt: number;
  order?: {
    order_number: string;
    customer_name: string;
    phone: string;
  };
}

export interface SimpleOrderOption {
  id: number;
  order_number: string;
  customer_name: string;
  total_bdt: number;
}

export function ReturnsManagerClient({
  initialReturns,
  orderOptions,
}: {
  initialReturns: ReturnRow[];
  orderOptions: SimpleOrderOption[];
}) {
  const [returns, setReturns] = useState<ReturnRow[]>(initialReturns);
  const [activeTab, setActiveTab] = useState<"all" | "return" | "exchange">("all");
  const [notice, setNotice] = useState<string | null>(null);

  const [orderId, setOrderId] = useState(
    orderOptions[0] ? String(orderOptions[0].id) : ""
  );
  const [type, setType] = useState<"return" | "exchange">("return");
  const [reason, setReason] = useState("");

  const filtered = useMemo(() => {
    if (activeTab === "all") return returns;
    return returns.filter((r) => r.type === activeTab);
  }, [returns, activeTab]);

  async function reload() {
    const res = await fetch("/api/admin/proxy/returns");
    if (res.ok) {
      const json = await res.json();
      setReturns(json.data ?? []);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!orderId) return;

    const res = await fetch("/api/admin/proxy/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: Number(orderId),
        type,
        reason,
      }),
    });

    if (res.ok) {
      setReason("");
      await reload();
      setNotice("Return / exchange request created.");
      window.setTimeout(() => setNotice(null), 3000);
    }
  }

  async function handleStatusChange(
    row: ReturnRow,
    nextStatus: string,
    restockItems = false
  ) {
    const res = await fetch(`/api/admin/proxy/returns/${row.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        restock_items: restockItems,
      }),
    });
    if (res.ok) {
      await reload();
      setNotice("Return / exchange status updated.");
      window.setTimeout(() => setNotice(null), 3000);
    }
  }

  return (
    <div className="space-y-6">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      {/* Create Return / Exchange Form */}
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold">Select Order *</label>
          <select
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          >
            {orderOptions.length === 0 ? (
              <option value="">No orders available</option>
            ) : (
              orderOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order_number} — {o.customer_name}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Request Type *</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "return" | "exchange")}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          >
            <option value="return">Sales Return</option>
            <option value="exchange">Exchange</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Reason *</label>
          <input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Damaged pot in transit"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="flex items-end">
          <Button type="submit" variant="primary" disabled={!orderId} className="w-full">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Request</span>
          </Button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: "all", label: "All" },
          { id: "return", label: "Returns" },
          { id: "exchange", label: "Exchanges" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as "all" | "return" | "exchange")}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${
              activeTab === tab.id
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-surface text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs text-foreground-muted">
            <tr>
              <th className="p-3.5">Request #</th>
              <th className="p-3.5">Order & Customer</th>
              <th className="p-3.5">Reason</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-foreground-muted">
                  No return or exchange records found.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id}>
                  <td className="p-3.5">
                    <p className="font-bold text-foreground">{r.return_number}</p>
                    <span className="text-xs font-semibold uppercase text-primary">
                      {r.type}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs">
                    <p className="font-semibold text-foreground">
                      {r.order?.order_number ?? `#${r.order_id}`}
                    </p>
                    <p className="text-foreground-muted">
                      {r.order?.customer_name ?? ""}
                    </p>
                  </td>
                  <td className="p-3.5 text-xs text-foreground-muted">{r.reason}</td>
                  <td className="p-3.5 font-semibold">
                    {formatBdtPrice(r.refund_amount_bdt)}
                  </td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {r.status === "requested" ? (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(r, "approved")}
                          className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary"
                        >
                          Approve
                        </button>
                      ) : null}
                      {r.status === "approved" ? (
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatusChange(
                              r,
                              r.type === "exchange" ? "exchanged" : "refunded",
                              true
                            )
                          }
                          className="rounded border border-primary px-2.5 py-1 text-xs font-semibold text-primary hover:bg-surface-muted"
                        >
                          Complete & Restock
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
