import { NextResponse } from "next/server";

interface OrderPayload {
  customerName?: string;
  phone?: string;
  city?: string;
  address?: string;
  note?: string;
  items?: Array<{ productId: string; quantity: number }>;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as OrderPayload;

    if (
      !body.customerName?.trim() ||
      !body.phone?.trim() ||
      !body.city?.trim() ||
      !body.address?.trim() ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { message: "অনুগ্রহ করে ডেলিভারির সকল প্রয়োজনীয় তথ্য পূরণ করুন।" },
        { status: 400 }
      );
    }

    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (baseUrl) {
      const upstream = await fetch(`${baseUrl}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...body,
          paymentMethod: "cod",
        }),
      });

      const result = await upstream.json();
      if (upstream.ok) {
        return NextResponse.json({ mode: "live", ...result });
      }
      return NextResponse.json(result, { status: upstream.status });
    }

    const previewOrderId = `KS-${Date.now().toString().slice(-6)}`;
    return NextResponse.json({
      mode: "preview",
      orderId: previewOrderId,
      message:
        "প্রিভিউ অর্ডার গ্রহণ করা হয়েছে (Laravel ও MySQL সংযোগ যুক্ত হলে প্রকৃত অর্ডার ডাটাবেসে সংরক্ষিত হবে)।",
    });
  } catch {
    return NextResponse.json(
      { message: "অর্ডার প্রক্রিয়াকরণে সমস্যা হয়েছে। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
