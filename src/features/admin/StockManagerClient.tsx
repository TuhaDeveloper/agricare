"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export interface StockProduct {
  id: number;
  sku: string;
  name_bn: string;
  stock_count: number;
  low_stock_threshold: number;
  unit_label: string;
  category?: { name_bn: string };
}

export interface StockMovementRow {
  id: number;
  type: string;
  quantity_delta: number;
  batch_code: string | null;
  expiry_date: string | null;
  note: string | null;
  created_at: string;
  product?: { name_bn: string; sku: string };
}

export function StockManagerClient({
  initialProducts,
  initialMovements,
}: {
  initialProducts: StockProduct[];
  initialMovements: StockMovementRow[];
}) {
  const [products, setProducts] = useState<StockProduct[]>(initialProducts);
  const [movements, setMovements] = useState<StockMovementRow[]>(initialMovements);
  const [notice, setNotice] = useState<string | null>(null);

  const [productId, setProductId] = useState(
    initialProducts[0] ? String(initialProducts[0].id) : ""
  );
  const [type, setType] = useState<"restock" | "damage" | "adjustment">("restock");
  const [quantity, setQuantity] = useState("10");
  const [batchCode, setBatchCode] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdjust(e: FormEvent) {
    e.preventDefault();
    if (!productId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/proxy/stock/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: Number(productId),
          type,
          quantity: Number(quantity),
          batch_code: batchCode || null,
          expiry_date: expiryDate || null,
          note: note || null,
        }),
      });

      if (res.ok) {
        const listRes = await fetch("/api/admin/proxy/stock");
        if (listRes.ok) {
          const json = await listRes.json();
          setProducts(json.products ?? []);
          setMovements(json.movements ?? []);
        }
        setBatchCode("");
        setExpiryDate("");
        setNote("");
        setNotice("Stock and batch ledger updated.");
        window.setTimeout(() => setNotice(null), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      {/* Stock Entry Form */}
      <form
        onSubmit={handleAdjust}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-semibold">Select Product *</label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name_bn} ({p.stock_count})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Action Type *</label>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as "restock" | "damage" | "adjustment")
            }
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          >
            <option value="restock">Restock (+)</option>
            <option value="damage">Damage (-)</option>
            <option value="adjustment">Set Exact Stock</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Quantity *</label>
          <input
            required
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Batch Code</label>
          <input
            value={batchCode}
            onChange={(e) => setBatchCode(e.target.value)}
            placeholder="BATCH-01"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Expiry Date</label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-5">
          <label className="mb-1 block text-xs font-semibold">Note</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Supplier or restock notes..."
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="flex items-end">
          <Button type="submit" variant="primary" disabled={saving} className="w-full">
            {saving ? "Updating..." : "Update Stock"}
          </Button>
        </div>
      </form>

      {/* Current Stock & Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-x-auto rounded-xl border border-border bg-surface lg:col-span-5">
          <div className="border-b border-border p-4">
            <h2 className="text-base font-bold text-foreground">Current Stock Levels</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs text-foreground-muted">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3 text-right">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((p) => {
                const low = p.stock_count <= p.low_stock_threshold;
                return (
                  <tr key={p.id}>
                    <td className="p-3">
                      <p className="font-semibold text-foreground">{p.name_bn}</p>
                      <p className="text-xs text-foreground-muted">{p.sku}</p>
                    </td>
                    <td className="p-3 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          low
                            ? "bg-danger/10 text-danger"
                            : "bg-surface-muted text-primary"
                        }`}
                      >
                        {p.stock_count}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface lg:col-span-7">
          <div className="border-b border-border p-4">
            <h2 className="text-base font-bold text-foreground">Stock Movement Ledger</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs text-foreground-muted">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Type</th>
                <th className="p-3">Delta</th>
                <th className="p-3">Batch / Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="p-3">
                    <p className="font-medium text-foreground">
                      {m.product?.name_bn ?? "—"}
                    </p>
                    <p className="text-xs text-foreground-muted">{m.note ?? ""}</p>
                  </td>
                  <td className="p-3 text-xs font-semibold">{m.type}</td>
                  <td
                    className={`p-3 font-bold ${
                      m.quantity_delta >= 0 ? "text-primary" : "text-danger"
                    }`}
                  >
                    {m.quantity_delta >= 0 ? "+" : ""}
                    {m.quantity_delta}
                  </td>
                  <td className="p-3 text-xs text-foreground-muted">
                    {m.batch_code ?? "—"}
                    {m.expiry_date ? ` (${m.expiry_date.slice(0, 10)})` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
