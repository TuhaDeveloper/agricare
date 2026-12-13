import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ks_admin_token")?.value;
  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");

  if (token && baseUrl) {
    try {
      await fetch(`${baseUrl}/admin/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
    } catch {
      // Ignore upstream errors on logout
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete("ks_admin_token");
  return response;
}
