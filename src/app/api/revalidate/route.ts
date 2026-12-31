import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { secret?: string };
    const expected = process.env.REVALIDATE_SECRET || "chashghor-revalidate";

    if (body.secret !== expected) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/categories");
    revalidatePath("/guides");
    revalidatePath("/updates");
    revalidatePath("/support");

    return NextResponse.json({ revalidated: true });
  } catch {
    return NextResponse.json({ revalidated: false }, { status: 500 });
  }
}
