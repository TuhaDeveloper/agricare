import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    return NextResponse.json(
      { message: "সার্ভার সংযুক্ত নয়।" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const upstream = await fetch(`${baseUrl}/orders/return-request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { message: "রিটার্ন/এক্সচেঞ্জ অনুরোধ পাঠানো যায়নি।" },
      { status: 502 }
    );
  }
}
