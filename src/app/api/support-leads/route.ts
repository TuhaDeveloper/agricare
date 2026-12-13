import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");

    if (baseUrl) {
      try {
        const upstream = await fetch(`${baseUrl}/support-leads`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(body),
        });
        const data = await upstream.json().catch(() => ({}));
        if (upstream.ok || upstream.status === 422) {
          return NextResponse.json(data, { status: upstream.status });
        }
      } catch {
        // Fall through to preview response if Laravel is offline
      }
    }

    return NextResponse.json(
      {
        message:
          "আপনার অনুরোধটি নোট করা হয়েছে। দ্রুত পরামর্শের জন্য আমাদের সহায়তা পেজ দেখুন।",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "অনুরোধ পাঠানো যায়নি।" },
      { status: 500 }
    );
  }
}
