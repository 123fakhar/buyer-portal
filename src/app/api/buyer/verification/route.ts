import { NextRequest, NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";
import { computeReportHash } from "@/lib/report-export";

export async function POST(request: NextRequest) {
  try {
    await requireBuyer();
    const { reportId } = await request.json();

    if (!reportId || typeof reportId !== "string") {
      return NextResponse.json({ error: "Report ID is required" }, { status: 400 });
    }

    const report = await db.report.findUnique({
      where: { reportId: reportId.trim() },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const computedHash = computeReportHash(
      report.summaryStats,
      report.generatedAt,
      report.callCount
    );
    const verified = computedHash === report.sha256Hash;

    return NextResponse.json({
      reportId: report.reportId,
      generatedAt: report.generatedAt.toISOString(),
      generatedBy: report.generatedBy,
      sha256Hash: report.sha256Hash,
      verificationToken: report.verificationToken,
      verified,
    });
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Verification failed" }, { status });
  }
}
