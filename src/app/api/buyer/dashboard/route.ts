import { NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { getDashboardStats, getChartData } from "@/lib/dashboard";

export async function GET() {
  try {
    await requireBuyer();
    const [stats, charts] = await Promise.all([getDashboardStats(), getChartData()]);
    return NextResponse.json({ stats, charts });
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Failed to fetch dashboard" }, { status });
  }
}
