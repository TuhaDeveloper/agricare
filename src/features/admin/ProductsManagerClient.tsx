"use client";

import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import { formatBdtPrice } from "@/lib/format";

export interface AdminCategory {
  id: number;
  name_bn: string;
}

export interface AdminVariant {
  id: number;
  sku: string;
  attribute_type: string;
  label_bn: string;
  price_bdt: number;
  stock_count: number;
}

export interface AdminProductImage {
  id: number;
  url: string;
  alt_bn: string;
  is_primary: boolean;
}

export interface AdminProduct {
  id: number;
  category_id: number;
  sku: string;
  name_bn: string;
  brand: string;
  price_bdt: number;
  original_price_bdt: number | null;
  stock_count: number;
  low_stock_threshold: number;
  unit_label: string;
  short_description_bn: string;
  usage_instructions_bn: string | null;
  is_active: boolean;
  category?: AdminCategory;
  images?: AdminProductImage[];
  variants?: AdminVariant[];
}

export function ProductsManagerClient({
  initialProducts,
  categories,
}: {
  initialProducts: AdminProduct[];
  categories: AdminCategory[];
}) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  const [nameBn, setNameBn] = useState("");
  const [sku, setSku] = useState("");
  const [brand, setBrand] = useState("কৃষিসেবা");
  const [categoryId, setCategoryId] = useState(
    categories[0] ? String(categories[0].id) : ""
  );
  const [priceBdt, setPriceBdt] = useState("");
  const [originalPriceBdt, setOriginalPriceBdt] = useState("");
  const [stockCount, setStockCount] = useState("10");
  const [unitLabel, setUnitLabel] = useState("প্রতিটি");
  const [shortDesc, setShortDesc] = useState("");
  const [usageInst, setUsageInst] = useState("");
  const [primaryImageUrl, setPrimaryImageUrl] = useState("/images/product-clay-pot.jpg");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);
  const [subBusy, setSubBusy] = useState(false);

  // Variant creation state (inside Edit modal)
  const [varSku, setVarSku] = useState("");
  const [varType, setVarType] = useState("size");
  const [varLabel, setVarLabel] = useState("");
  const [varPrice, setVarPrice] = useState("");
  const [varStock, setVarStock] = useState("10");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name_bn.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, query]);

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  }

  async function reloadProducts(editingId?: number) {
    const res = await fetch("/api/admin/proxy/products", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const list = (json.products ?? []) as AdminProduct[];
      setProducts(list);
      const targetId = editingId ?? editing?.id;
      if (targetId) {
        const updated = list.find((item) => item.id === targetId) ?? null;
        setEditing(updated);
      }
    }
  }

  async function handleAddVariant() {
    if (!editing) return;
    if (!varSku.trim() || !varLabel.trim() || !varPrice || Number(varPrice) <= 0) {
      setModalError("Please enter a valid Variant SKU, Label, and numeric Price.");
      return;
    }

    setSubBusy(true);
    setModalError(null);
    setModalSuccess(null);
    try {
      const res = await fetch(`/api/admin/proxy/products/${editing.id}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: varSku.trim(),
          attribute_type: varType,
          label_bn: varLabel.trim(),
          price_bdt: Number(varPrice),
          stock_count: Number(varStock || 0),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setModalError(json.message ?? "Could not add variant.");
        return;
      }
      setVarSku("");
      setVarLabel("");
      setVarPrice("");
      await reloadProducts(editing.id);
      setModalSuccess("Product variant added.");
    } finally {
      setSubBusy(false);
    }
  }

  async function handleDeleteVariant(variantId: number) {
    if (!editing) return;
    setSubBusy(true);
    setModalError(null);
    setModalSuccess(null);
    try {
      const res = await fetch(
        `/api/admin/proxy/products/${editing.id}/variants/${variantId}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setModalError("Could not remove variant.");
        return;
      }
      await reloadProducts(editing.id);
      setModalSuccess("Variant removed.");
    } finally {
      setSubBusy(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setModalError(null);
    setModalSuccess(null);
    setNameBn("");
    setSku("");
    setBrand("কৃষিসেবা");
    setCategoryId(categories[0] ? String(categories[0].id) : "");
    setPriceBdt("");
    setOriginalPriceBdt("");
    setStockCount("10");
    setUnitLabel("প্রতিটি");
    setShortDesc("");
    setUsageInst("");
    setPrimaryImageUrl("/images/product-clay-pot.jpg");
    setNewGalleryUrl("");
    setModalOpen(true);
  }

  function openEdit(p: AdminProduct) {
    setEditing(p);
    setModalError(null);
    setModalSuccess(null);
    setNameBn(p.name_bn);
    setSku(p.sku);
    setBrand(p.brand);
    setCategoryId(String(p.category_id));
    setPriceBdt(String(p.price_bdt));
    setOriginalPriceBdt(p.original_price_bdt ? String(p.original_price_bdt) : "");
    setStockCount(String(p.stock_count));
    setUnitLabel(p.unit_label);
    setShortDesc(p.short_description_bn);
    setUsageInst(p.usage_instructions_bn ?? "");
    setModalOpen(true);
  }

  async function handleAddGalleryImage() {
    if (!editing) return;
    if (!newGalleryUrl.trim()) {
      setModalError("Please upload an image or paste an image URL first.");
      return;
    }

    setSubBusy(true);
    setModalError(null);
    setModalSuccess(null);
    try {
      const res = await fetch(`/api/admin/proxy/products/${editing.id}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: newGalleryUrl.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setModalError(json.message ?? "Could not add gallery image.");
        return;
      }
      setNewGalleryUrl("");
      await reloadProducts(editing.id);
      setModalSuccess("Gallery image added.");
    } finally {
      setSubBusy(false);
    }
  }

  async function handleDeleteGalleryImage(imageId: number) {
    if (!editing) return;
    setSubBusy(true);
    setModalError(null);
    setModalSuccess(null);
    try {
      const res = await fetch(
        `/api/admin/proxy/products/${editing.id}/images/${imageId}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setModalError("Could not remove gallery image.");
        return;
      }
      await reloadProducts(editing.id);
      setModalSuccess("Gallery image removed.");
    } finally {
      setSubBusy(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        category_id: Number(categoryId),
        name_bn: nameBn,
        sku,
        brand,
        price_bdt: Number(priceBdt),
        original_price_bdt: originalPriceBdt ? Number(originalPriceBdt) : null,
        stock_count: Number(stockCount),
        unit_label: unitLabel,
        short_description_bn: shortDesc,
        usage_instructions_bn: usageInst || null,
        ...(!editing ? { image_url: primaryImageUrl } : {}),
      };

      const url = editing
        ? `/api/admin/proxy/products/${editing.id}`
        : "/api/admin/proxy/products";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setModalOpen(false);
        await reloadProducts();
        showNotice(
          editing
            ? "Product updated and synced with the live storefront."
            : "New product created and published to the store."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(p: AdminProduct) {
    const res = await fetch(`/api/admin/proxy/products/${p.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await reloadProducts();
      showNotice(`${p.name_bn} has been deactivated.`);
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, SKU, or brand..."
            className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm"
          />
        </div>

        <Button variant="primary" size="md" onClick={openCreate} className="rounded-full">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs text-foreground-muted">
            <tr>
              <th className="p-3.5">Product & SKU</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-background/60">
                <td className="p-3.5">
                  <p className="font-bold text-foreground">{p.name_bn}</p>
                  <p className="text-xs text-foreground-muted">
                    {p.sku} · {p.unit_label}
                  </p>
                </td>
                <td className="p-3.5 text-xs text-foreground-muted">
                  {p.category?.name_bn ?? "—"}
                </td>
                <td className="p-3.5 font-semibold text-primary">
                  {formatBdtPrice(p.price_bdt)}
                </td>
                <td className="p-3.5 font-semibold">{p.stock_count}</td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.is_active
                        ? "bg-surface-muted text-primary"
                        : "bg-danger/10 text-danger"
                    }`}
                  >
                    {p.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.name_bn}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface-muted"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    {p.is_active ? (
                      <button
                        type="button"
                        onClick={() => void handleDeactivate(p)}
                        aria-label={`Deactivate ${p.name_bn}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-danger hover:bg-danger/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold text-foreground">
                {editing ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-foreground-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError ? (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-xs font-semibold text-danger"
              >
                {modalError}
              </div>
            ) : null}
            {modalSuccess ? (
              <div className="mb-3 rounded-lg border border-primary/30 bg-surface-muted px-3 py-2 text-xs font-semibold text-primary">
                {modalSuccess}
              </div>
            ) : null}

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Product Name (Bangla) *</label>
                <input
                  required
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">SKU *</label>
                  <input
                    required
                    disabled={Boolean(editing)}
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name_bn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Price (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={priceBdt}
                    onChange={(e) => setPriceBdt(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Original Price</label>
                  <input
                    type="number"
                    value={originalPriceBdt}
                    onChange={(e) => setOriginalPriceBdt(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Stock *</label>
                  <input
                    required
                    type="number"
                    value={stockCount}
                    onChange={(e) => setStockCount(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Brand *</label>
                  <input
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Unit Label *</label>
                  <input
                    required
                    value={unitLabel}
                    onChange={(e) => setUnitLabel(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Short Description *</label>
                <textarea
                  required
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Usage Instructions</label>
                <textarea
                  rows={2}
                  value={usageInst}
                  onChange={(e) => setUsageInst(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                />
              </div>

              {!editing ? (
                <ImageUploadField
                  label="Primary Product Image"
                  value={primaryImageUrl}
                  onChange={setPrimaryImageUrl}
                />
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Product"}
                </Button>
              </div>
            </form>

            {editing ? (
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <h3 className="text-sm font-bold text-foreground">
                  Product Gallery Images
                </h3>

                {editing.images && editing.images.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {editing.images.map((img) => (
                      <div
                        key={img.id}
                        className="relative overflow-hidden rounded-lg border border-border bg-background p-1.5 text-center"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.url}
                          alt={img.alt_bn}
                          className="h-16 w-full rounded object-cover"
                        />
                        <button
                          type="button"
                          disabled={subBusy}
                          onClick={() => void handleDeleteGalleryImage(img.id)}
                          className="mt-1 text-[11px] font-semibold text-danger hover:underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-foreground-muted">No gallery images yet.</p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <ImageUploadField
                      label="Add Gallery Image"
                      value={newGalleryUrl}
                      onChange={setNewGalleryUrl}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={subBusy}
                    onClick={() => void handleAddGalleryImage()}
                  >
                    + Add Image
                  </Button>
                </div>
              </div>
            ) : null}

            {editing ? (
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <h3 className="text-sm font-bold text-foreground">
                  Product Variants (Size / Weight / Liter)
                </h3>

                {editing.variants && editing.variants.length > 0 ? (
                  <ul className="divide-y divide-border rounded-lg border border-border text-xs">
                    {editing.variants.map((v) => (
                      <li
                        key={v.id}
                        className="flex items-center justify-between gap-2 px-3 py-2"
                      >
                        <div>
                          <span className="font-bold text-foreground">{v.label_bn}</span>{" "}
                          <span className="text-foreground-muted">
                            ({v.attribute_type} · {v.sku})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-primary">
                            {formatBdtPrice(v.price_bdt)} · {v.stock_count}
                          </span>
                          <button
                            type="button"
                            disabled={subBusy}
                            onClick={() => void handleDeleteVariant(v.id)}
                            className="text-danger hover:underline disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-foreground-muted">No variants yet.</p>
                )}

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <input
                    value={varSku}
                    onChange={(e) => setVarSku(e.target.value)}
                    placeholder="Variant SKU"
                    className="h-9 rounded-md border border-border bg-background px-2.5 text-xs"
                  />
                  <select
                    value={varType}
                    onChange={(e) => setVarType(e.target.value)}
                    className="h-9 rounded-md border border-border bg-background px-2 text-xs"
                  >
                    <option value="size">size (inch)</option>
                    <option value="weight">weight (kg/g)</option>
                    <option value="volume_liter">volume (ml/L)</option>
                    <option value="pack">pack</option>
                    <option value="combo">combo</option>
                  </select>
                  <input
                    value={varLabel}
                    onChange={(e) => setVarLabel(e.target.value)}
                    placeholder="Label (e.g. ১ লিটার)"
                    className="h-9 rounded-md border border-border bg-background px-2.5 text-xs"
                  />
                  <input
                    type="number"
                    value={varPrice}
                    onChange={(e) => setVarPrice(e.target.value)}
                    placeholder="Price (BDT)"
                    className="h-9 rounded-md border border-border bg-background px-2.5 text-xs"
                  />
                  <input
                    type="number"
                    value={varStock}
                    onChange={(e) => setVarStock(e.target.value)}
                    placeholder="Stock"
                    className="h-9 rounded-md border border-border bg-background px-2.5 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={subBusy}
                    onClick={() => void handleAddVariant()}
                  >
                    + Add Variant
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
