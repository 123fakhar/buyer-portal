import { NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await requireBuyer();
    const reports = await db.report.findMany({ orderBy: { generatedAt: "desc" } });
    return NextResponse.json(reports);
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Failed to fetch reports" }, { status });
  }
}
