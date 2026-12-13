import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (!baseUrl) {
      return NextResponse.json(
        { message: "LARAVEL_API_BASE_URL সেট করা নেই।" },
        { status: 500 }
      );
    }

    const upstream = await fetch(`${baseUrl}/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = (await upstream.json()) as {
      token?: string;
      user?: { id: number; name: string; email: string; role: string };
      message?: string;
    };

    if (!upstream.ok || !data.token) {
      return NextResponse.json(
        { message: data.message ?? "লগইন ব্যর্থ হয়েছে।" },
        { status: upstream.status }
      );
    }

    const response = NextResponse.json({ user: data.user });
    response.cookies.set("ks_admin_token", data.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "সার্ভারের সাথে সংযোগ করা যায়নি।" },
      { status: 500 }
    );
  }
}
