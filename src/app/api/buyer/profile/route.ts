import { NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await requireBuyer();
    const user = await db.user.findUnique({
      where: { id: session.id },
      select: {
        name: true,
        email: true,
        role: true,
        companyName: true,
        lastLoginAt: true,
        profilePhoto: true,
        notifyReports: true,
        notifyCalls: true,
        notifyWeekly: true,
      },
    });
    return NextResponse.json(user);
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Failed" }, { status });
  }
}
