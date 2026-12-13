"use client";

import { Edit3, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ImageUploadField } from "@/features/admin/ImageUploadField";

export interface AdminCategoryRow {
  id: number;
  slug: string;
  name_bn: string;
  description_bn: string | null;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  products_count?: number;
}

export function CategoriesManagerClient({
  initialCategories,
}: {
  initialCategories: AdminCategoryRow[];
}) {
  const [categories, setCategories] = useState<AdminCategoryRow[]>(initialCategories);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);

  const [nameBn, setNameBn] = useState("");
  const [descriptionBn, setDescriptionBn] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/product-clay-pot.jpg");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  }

  async function reload() {
    const res = await fetch("/api/admin/proxy/categories");
    if (res.ok) {
      const json = await res.json();
      setCategories(json.data ?? []);
    }
  }

  function openCreate() {
    setEditing(null);
    setNameBn("");
    setDescriptionBn("");
    setImageUrl("/images/product-clay-pot.jpg");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(c: AdminCategoryRow) {
    setEditing(c);
    setNameBn(c.name_bn);
    setDescriptionBn(c.description_bn ?? "");
    setImageUrl(c.image_url);
    setSortOrder(String(c.sort_order));
    setIsActive(c.is_active);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name_bn: nameBn,
        description_bn: descriptionBn || null,
        image_url: imageUrl,
        sort_order: Number(sortOrder),
        is_active: isActive,
      };
      const url = editing
        ? `/api/admin/proxy/categories/${editing.id}`
        : "/api/admin/proxy/categories";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setModalOpen(false);
        await reload();
        flash(editing ? "Category updated and synced." : "New category created.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c: AdminCategoryRow) {
    const res = await fetch(`/api/admin/proxy/categories/${c.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await reload();
      flash("Category updated/removed.");
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button variant="primary" onClick={openCreate} className="rounded-full">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs text-foreground-muted">
            <tr>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Name & Slug</th>
              <th className="p-3.5">Description</th>
              <th className="p-3.5">Products</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-background/60">
                <td className="p-3.5 font-semibold">{c.sort_order}</td>
                <td className="p-3.5">
                  <p className="font-bold text-foreground">{c.name_bn}</p>
                  <p className="text-xs text-foreground-muted">{c.slug}</p>
                </td>
                <td className="max-w-xs truncate p-3.5 text-xs text-foreground-muted">
                  {c.description_bn ?? "—"}
                </td>
                <td className="p-3.5 font-semibold">{c.products_count ?? 0}</td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      c.is_active
                        ? "bg-surface-muted text-primary"
                        : "bg-danger/10 text-danger"
                    }`}
                  >
                    {c.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      aria-label={`Edit ${c.name_bn}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface-muted"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(c)}
                      aria-label={`Delete ${c.name_bn}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold text-foreground">
                {editing ? "Edit Category" : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-foreground-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Category Name *</label>
                <input
                  required
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={descriptionBn}
                  onChange={(e) => setDescriptionBn(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                />
              </div>

              <ImageUploadField
                label="Category Image"
                value={imageUrl}
                onChange={setImageUrl}
              />

              <div>
                <label className="mb-1 block text-xs font-semibold">Sort Order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>

              {editing ? (
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Active on Storefront</span>
                </label>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
