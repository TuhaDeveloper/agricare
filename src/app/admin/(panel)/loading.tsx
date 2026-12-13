export default function AdminPanelLoading() {
  return (
    <div className="space-y-4">
      <div className="h-16 animate-pulse rounded-xl bg-surface-muted" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-surface-muted" />
    </div>
  );
}
