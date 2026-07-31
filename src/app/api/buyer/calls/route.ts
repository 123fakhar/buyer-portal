import { NextRequest, NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    await requireBuyer();
    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "25");
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") || "timestamp";
    const order = searchParams.get("order") || "desc";
    const status = searchParams.get("status");
    const campaign = searchParams.get("campaign");
    const direction = searchParams.get("direction");
    const state = searchParams.get("state");

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { phoneNumber: { contains: search } },
        { callId: { contains: search } },
        { campaign: { contains: search } },
        { agent: { contains: search } },
        { buyer: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (campaign) where.campaign = { contains: campaign };
    if (direction) where.direction = direction;
    if (state) where.state = state;

    const [calls, total] = await Promise.all([
      db.call.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.call.count({ where }),
    ]);

    return NextResponse.json({ calls, total, page, limit });
  } catch (error) {
    const status = (error as { status?: number }).status || 500;
    return NextResponse.json({ error: "Failed to fetch calls" }, { status });
  }
}
