import { NextRequest, NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireBuyer();
    const { id } = await params;
    const call = await db.call.findUnique({
      where: { id },
      include: { notes: { orderBy: { createdAt: "desc" } } },
    });
    if (!call) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(call);
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Failed to fetch call" }, { status });
  }
}
