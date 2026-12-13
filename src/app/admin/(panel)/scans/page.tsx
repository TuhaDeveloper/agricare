import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import { fetchAdminJson } from "@/lib/admin-server";

interface ScansPayload {
  scans: Array<{
    id: number;
    scan_uuid: string;
    plant_name: string | null;
    observed_symptoms_bn: string | null;
    detected_tags_json: string[] | null;
    status: string;
    created_at: string;
  }>;
  leads: Array<{
    id: number;
    customer_name: string;
    phone: string;
    message: string;
    status: string;
  }>;
  demands: Array<{
    id: number;
    requested_item_name: string;
    occurrence_count: number;
    status: string;
  }>;
}

async function ScansLoader() {
  const data = await fetchAdminJson<ScansPayload>("scans");
  const scans = data?.scans ?? [];
  const leads = data?.leads ?? [];
  const demands = data?.demands ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-3 text-base font-bold text-foreground">Recent AI Plant Scans</h2>
        {scans.length === 0 ? (
          <p className="text-sm text-foreground-muted">No scan records yet.</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {scans.map((s) => (
              <li key={s.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    {s.plant_name ?? "Unspecified Plant"} ({s.scan_uuid.slice(0, 8)})
                  </span>
                  <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-primary">
                    {s.status}
                  </span>
                </div>
                {s.observed_symptoms_bn ? (
                  <p className="mt-1 text-xs text-foreground-muted">
                    {s.observed_symptoms_bn}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-3 text-base font-bold text-foreground">Support Leads</h2>
          {leads.length === 0 ? (
            <p className="text-sm text-foreground-muted">No support leads.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {leads.map((l) => (
                <li key={l.id} className="py-2.5">
                  <p className="font-semibold">
                    {l.customer_name} ({l.phone})
                  </p>
                  <p className="text-xs text-foreground-muted">{l.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-3 text-base font-bold text-foreground">
            Unmet Product Demand
          </h2>
          {demands.length === 0 ? (
            <p className="text-sm text-foreground-muted">No unmet product requests.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {demands.map((d) => (
                <li key={d.id} className="flex justify-between py-2.5">
                  <span>{d.requested_item_name}</span>
                  <span className="font-bold text-primary">
                    {d.occurrence_count}x
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminScansPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <ScansLoader />
    </Suspense>
  );
}
