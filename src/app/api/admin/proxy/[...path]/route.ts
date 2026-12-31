import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function proxyRequest(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const cookieStore = await cookies();
  const token = cookieStore.get("ks_admin_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "অননুমোদিত প্রবেশ।" }, { status: 401 });
  }

  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    return NextResponse.json(
      { message: "LARAVEL_API_BASE_URL সেট করা নেই।" },
      { status: 500 }
    );
  }

  const url = new URL(request.url);
  const targetUrl = `${baseUrl}/admin/${path.join("/")}${url.search}`;
  const method = request.method;
  const body = method !== "GET" && method !== "HEAD" ? await request.text() : undefined;

  const upstream = await fetch(targetUrl, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body,
    cache: "no-store",
  });

  if (upstream.ok && method !== "GET") {
    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/categories");
    revalidatePath("/guides");
    revalidatePath("/updates");
    revalidatePath("/support");
  }

  const data = await upstream.json().catch(() => ({}));
  return NextResponse.json(data, { status: upstream.status });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
