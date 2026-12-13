import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const body = await request.json();

  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (baseUrl) {
    const upstream = await fetch(
      `${baseUrl}/products/${encodeURIComponent(slug)}/reviews`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  }

  return NextResponse.json(
    {
      message:
        "রিভিউ গ্রহণ করা হয়েছে (Laravel API সংযোগ সক্রিয় হলে অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে)।",
    },
    { status: 201 }
  );
}
