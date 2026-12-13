import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim() ?? "";
  const phone = searchParams.get("phone")?.trim() ?? "";

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { message: "অর্ডার নম্বর এবং মোবাইল নম্বর দিন।" },
      { status: 400 }
    );
  }

  const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    return NextResponse.json(
      { message: "অর্ডার ট্র্যাকিং সার্ভার সংযুক্ত নয়।" },
      { status: 503 }
    );
  }

  try {
    const query = new URLSearchParams({ orderNumber, phone });
    const upstream = await fetch(`${baseUrl}/orders/track?${query.toString()}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { message: "অর্ডার তথ্য আনা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 502 }
    );
  }
}
