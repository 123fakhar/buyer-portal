import { NextRequest, NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    await requireBuyer();
    const q = request.nextUrl.searchParams.get("q") || "";
    if (q.length < 2) return NextResponse.json({ results: [] });

    const results: Array<{ type: string; label: string; href: string }> = [];

    const calls = await db.call.findMany({
      where: {
        OR: [
          { phoneNumber: { contains: q } },
          { callId: { contains: q } },
          { campaign: { contains: q } },
          { agent: { contains: q } },
          { buyer: { contains: q } },
        ],
      },
      take: 5,
    });

    for (const c of calls) {
      results.push({ type: "Call", label: `${c.callId} — ${c.phoneNumber}`, href: `/buyer/calls/${c.id}` });
    }

    const reports = await db.report.findMany({
      where: { reportId: { contains: q } },
      take: 3,
    });

    for (const r of reports) {
      results.push({ type: "Report", label: r.reportId, href: "/buyer/reports" });
    }

    return NextResponse.json({ results: results.slice(0, 8) });
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Search failed" }, { status });
  }
}
