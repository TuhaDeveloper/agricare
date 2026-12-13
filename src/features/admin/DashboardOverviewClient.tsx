"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeftRight,
  Calendar,
  Camera,
  CheckCircle2,
  Package,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { formatBdtPrice } from "@/lib/format";

export interface DashboardPayload {
  date: string;
  metrics: {
    dailySalesBdt: number;
    dailyOrdersCount: number;
    dailyDeliveredCount: number;
    dailyReturnsCount: number;
    dailyScansCount: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    lowStockProducts: number;
    publishedGuides: number;
    draftGuides: number;
    openReturns: number;
  };
  recentOrders: Array<{
    id: number;
    order_number: string;
    customer_name: string;
    city: string;
    total_bdt: number;
    status: string;
  }>;
  lowStockList: Array<{
    id: number;
    sku: string;
    name_bn: string;
    stock_count: number;
    low_stock_threshold: number;
  }>;
  recentMovements: Array<{
    id: number;
    type: string;
    quantity_delta: number;
    batch_code: string | null;
    note: string | null;
    product?: { name_bn: string };
  }>;
}

export function DashboardOverviewClient({
  initialData,
}: {
  initialData: DashboardPayload;
}) {
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [selectedDate, setSelectedDate] = useState(initialData.date);
  const [loading, setLoading] = useState(false);

  async function handleDateChange(nextDate: string) {
    setSelectedDate(nextDate);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/proxy/dashboard?date=${encodeURIComponent(nextDate)}`
      );
      if (res.ok) {
        const json = (await res.json()) as DashboardPayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }

  const m = data.metrics;

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-foreground">Daily Operations Report</h2>
          <p className="text-xs text-foreground-muted">
            Select a date to view daily sales, orders, returns, and AI scan metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
          <label htmlFor="dashboard-date" className="sr-only">
            Select Date
          </label>
          <input
            id="dashboard-date"
            type="date"
            value={selectedDate}
            onChange={(e) => void handleDateChange(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          />
        </div>
      </div>

      {/* Daily KPI Grid */}
      <div
        className={`grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6 ${
          loading ? "opacity-60" : ""
        }`}
      >
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Daily Sales</span>
            <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-primary">
            {formatBdtPrice(m.dailySalesBdt)}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Daily Orders</span>
            <ShoppingCart className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-foreground">{m.dailyOrdersCount}</p>
          <p className="text-[11px] text-foreground-muted">
            Pending: {m.pendingOrders}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Delivered</span>
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-foreground">{m.dailyDeliveredCount}</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Returns / Exchange</span>
            <ArrowLeftRight className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-foreground">{m.dailyReturnsCount}</p>
          <p className="text-[11px] text-foreground-muted">Open: {m.openReturns}</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Low Stock</span>
            <AlertTriangle className="h-4 w-4 text-danger" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-danger">{m.lowStockProducts}</p>
          <p className="text-[11px] text-foreground-muted">
            Total Products: {m.totalProducts}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-foreground-muted">
            <span>Daily AI Scans</span>
            <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xl font-bold text-foreground">{m.dailyScansCount}</p>
        </div>
      </div>

      {/* 3 Operational Feeds */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Orders */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Recent Orders</h2>
            <Link
              href="/admin/sales"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All →
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-foreground-muted">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-foreground">{order.order_number}</p>
                    <p className="text-xs text-foreground-muted">
                      {order.customer_name} · {order.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {formatBdtPrice(order.total_bdt)}
                    </p>
                    <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                      {order.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Low Stock Alerts */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Low Stock Alerts</h2>
            <Link
              href="/admin/stock"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage Stock →
            </Link>
          </div>
          {data.lowStockList.length === 0 ? (
            <p className="text-sm text-foreground-muted">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.lowStockList.map((prod) => (
                <li key={prod.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-semibold text-foreground">{prod.name_bn}</p>
                    <p className="text-xs text-foreground-muted">{prod.sku}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-danger/10 px-2.5 py-0.5 text-xs font-bold text-danger">
                    {prod.stock_count} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Stock Movements */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Recent Stock Movements</h2>
            <Link
              href="/admin/stock"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Full Ledger →
            </Link>
          </div>
          {data.recentMovements.length === 0 ? (
            <p className="text-sm text-foreground-muted">No stock movements recorded.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentMovements.map((mov) => (
                <li key={mov.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium text-foreground">
                      {mov.product?.name_bn ?? "Product"}
                    </p>
                    <p className="truncate text-xs text-foreground-muted">
                      {mov.type} {mov.batch_code ? `· ${mov.batch_code}` : ""}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-bold ${
                      mov.quantity_delta >= 0 ? "text-primary" : "text-danger"
                    }`}
                  >
                    {mov.quantity_delta >= 0 ? "+" : ""}
                    {mov.quantity_delta}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick Module Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/admin/products"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <Package className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Add / Edit Products</span>
        </Link>
        <Link
          href="/admin/sales"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <ShoppingCart className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Manage Orders</span>
        </Link>
        <Link
          href="/admin/returns"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <ArrowLeftRight className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Returns & Exchanges</span>
        </Link>
        <Link
          href="/admin/stock"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <AlertTriangle className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Batch & Stock Entry</span>
        </Link>
      </div>
    </div>
  );
}
