import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  GuidesManagerClient,
  type AdminGuideRow,
  type AutoBlogJobRow,
  type AutoBlogSettings,
} from "@/features/admin/GuidesManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

const DEFAULT_AUTO_BLOG_SETTINGS: AutoBlogSettings = {
  enabled: false,
  frequency: "daily",
  run_time: "10:00",
  publish_mode: "draft",
  image_provider: "auto",
  muse_endpoint: "",
  muse_api_key_set: false,
  gemini_api_key_set: false,
  default_category: "auto",
  last_run_at: null,
  last_status: null,
};

async function GuidesLoader() {
  const data = await fetchAdminJson<{
    data: AdminGuideRow[];
    autoBlogSettings?: AutoBlogSettings;
    autoBlogJobs?: AutoBlogJobRow[];
  }>("guides");

  return (
    <GuidesManagerClient
      initialGuides={data?.data ?? []}
      initialSettings={data?.autoBlogSettings ?? DEFAULT_AUTO_BLOG_SETTINGS}
      initialJobs={data?.autoBlogJobs ?? []}
    />
  );
}

export default function AdminGuidesPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <GuidesLoader />
    </Suspense>
  );
}
