import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = body.query?.trim() ?? "";
    if (query.length < 3) {
      return NextResponse.json({ recorded: false }, { status: 400 });
    }

    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (!baseUrl) {
      return NextResponse.json({ recorded: false, mode: "preview" });
    }

    const upstream = await fetch(`${baseUrl}/guides/questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!upstream.ok) {
      return NextResponse.json({ recorded: false }, { status: upstream.status });
    }

    const data = await upstream.json();
    return NextResponse.json({ recorded: true, ...data });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 500 });
  }
}
