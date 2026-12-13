import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function requireAdminToken(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ks_admin_token")?.value;
  if (!token) {
    redirect("/admin/login");
  }
  return token;
}

export async function fetchAdminJson<T>(path: string): Promise<T | null> {
  const token = await requireAdminToken();
  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    return null;
  }

  try {
    const res = await fetch(`${baseUrl}/admin/${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (res.status === 401) {
      redirect("/admin/login");
    }
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
