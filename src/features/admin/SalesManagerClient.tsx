"use client";

import { Eye, Search, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatBdtPrice } from "@/lib/format";

export interface AdminOrderRow {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  total_bdt: number;
  status: string;
  created_at: string;
  items?: Array<{
    id: number;
    product_name_snapshot: string;
    quantity: number;
    unit_price_bdt: number;
    line_total_bdt: number;
  }>;
  shipment?: {
    courier_name: string | null;
    tracking_number: string | null;
    delivery_status: string;
  } | null;
}

const ORDER_STATUSES = [
  "all",
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;

export function SalesManagerClient({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);

  const [editStatus, setEditStatus] = useState("pending");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  function openDetail(order: AdminOrderRow) {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setCourierName(order.shipment?.courier_name ?? "");
    setTrackingNumber(order.shipment?.tracking_number ?? "");
    setNote("");
  }

  async function handleUpdateOrder(e: FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;

    const res = await fetch(`/api/admin/proxy/orders/${selectedOrder.id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: editStatus,
        courier_name: courierName || null,
        tracking_number: trackingNumber || null,
        note: note || null,
      }),
    });

    if (res.ok) {
      const listRes = await fetch("/api/admin/proxy/orders");
      if (listRes.ok) {
        const json = await listRes.json();
        setOrders(json.data ?? []);
      }
      setSelectedOrder(null);
      setNotice("Order and shipment tracking updated.");
      window.setTimeout(() => setNotice(null), 3000);
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ORDER_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? "border-primary bg-primary text-on-primary"
                  : "border-border bg-background text-foreground hover:bg-surface-muted"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order # or phone..."
            className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-xs"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs text-foreground-muted">
            <tr>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">City</th>
              <th className="p-3.5">Total (COD)</th>
              <th className="p-3.5">Courier / Tracking</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-foreground-muted">
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-background/60">
                  <td className="p-3.5 font-bold text-foreground">{o.order_number}</td>
                  <td className="p-3.5">
                    <p className="font-medium">{o.customer_name}</p>
                    <p className="text-xs text-foreground-muted">{o.phone}</p>
                  </td>
                  <td className="p-3.5 text-xs">{o.city}</td>
                  <td className="p-3.5 font-bold text-primary">
                    {formatBdtPrice(o.total_bdt)}
                  </td>
                  <td className="p-3.5 text-xs text-foreground-muted">
                    {o.shipment?.courier_name
                      ? `${o.shipment.courier_name} (${o.shipment.tracking_number ?? "—"})`
                      : "Unassigned"}
                  </td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(o)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-semibold hover:bg-surface-muted"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail & Shipment Modal */}
      {selectedOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold text-foreground">
                Order {selectedOrder.order_number}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-foreground-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 space-y-2 rounded-xl bg-background p-3.5 text-xs sm:text-sm">
              <p>
                <strong>Customer:</strong> {selectedOrder.customer_name} (
                {selectedOrder.phone})
              </p>
              <p>
                <strong>Address:</strong> {selectedOrder.address}, {selectedOrder.city}
              </p>
              <p>
                <strong>Total (COD):</strong>{" "}
                <span className="font-bold text-primary">
                  {formatBdtPrice(selectedOrder.total_bdt)}
                </span>
              </p>
              {selectedOrder.items && selectedOrder.items.length > 0 ? (
                <ul className="space-y-1 border-t border-border pt-2">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.product_name_snapshot} × {item.quantity}
                      </span>
                      <span>{formatBdtPrice(item.line_total_bdt)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <form onSubmit={handleUpdateOrder} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Order Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  {ORDER_STATUSES.filter((s) => s !== "all").map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Courier Name</label>
                  <input
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    placeholder="Steadfast / Pathao"
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tracking Number</label>
                  <input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="TRK-12345"
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Status Note</label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional delivery note..."
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setSelectedOrder(null)}>
                  Close
                </Button>
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
