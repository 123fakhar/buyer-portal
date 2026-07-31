import { NextRequest, NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import {
  generateReportCsv,
  generateReportExcel,
  generateReportPdf,
} from "@/lib/report-export";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireBuyer();
    const { id } = await params;
    const format = request.nextUrl.searchParams.get("format") || "csv";

    const report = await import("@/lib/db").then((m) =>
      m.db.report.findUnique({ where: { id } })
    );
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const filename = report.reportId;

    if (format === "excel" || format === "xlsx") {
      const buffer = await generateReportExcel(report.reportId);
      if (!buffer) return NextResponse.json({ error: "Export failed" }, { status: 500 });
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="${filename}.xlsx"`,
        },
      });
    }

    if (format === "pdf") {
      const buffer = await generateReportPdf(report.reportId);
      if (!buffer) return NextResponse.json({ error: "Export failed" }, { status: 500 });
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}.pdf"`,
        },
      });
    }

    const csv = await generateReportCsv(report.reportId);
    if (!csv) return NextResponse.json({ error: "Export failed" }, { status: 500 });
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}.csv"`,
      },
    });
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Download failed" }, { status });
  }
}
