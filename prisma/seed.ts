import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function computeReportHash(summaryStats: string, generatedAt: Date, callCount: number): string {
  const hashInput = summaryStats + generatedAt.toISOString() + callCount;
  return crypto.createHash("sha256").update(hashInput).digest("hex");
}

function parseTime(time: string): number {
  const parts = time.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function areaCode(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length >= 4) return cleaned.slice(1, 4);
  return "000";
}

function stateFromAreaCode(code: string): string {
  const map: Record<string, string> = {
    "402": "NE", "712": "IA", "730": "IL", "420": "KY", "220": "OH",
    "350": "FL", "210": "TX", "500": "CA", "400": "GA", "710": "NY",
    "505": "NM", "303": "CO", "615": "TN", "480": "AZ", "206": "WA",
    "312": "IL", "713": "TX", "404": "GA", "617": "MA", "702": "NV",
  };
  return map[code] || "US";
}

const calls = [
  { date: "2024-07-27T02:45:07", phone: "+17105551234", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "1:59:58", duration: "2:00:00", revenue: 16.21, status: "ANSWERED" },
  { date: "2024-07-27T08:15:22", phone: "+15005552345", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:07:41", duration: "0:07:43", revenue: 27.89, status: "ANSWERED" },
  { date: "2024-07-27T10:30:45", phone: "+17305553456", campaign: "Home Insurance I : SG00 : RTB", wait: "0:26", connected: null, duration: "0:00:26", revenue: null, status: "MISSED" },
  { date: "2024-07-27T11:45:12", phone: "+14205554567", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:07:47", duration: "0:07:49", revenue: 33.66, status: "ANSWERED" },
  { date: "2024-07-27T14:20:33", phone: "+13505555678", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:06:30", duration: "0:06:33", revenue: 32.54, status: "ANSWERED" },
  { date: "2024-07-27T16:55:08", phone: "+12105556789", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:03:58", duration: "0:04:00", revenue: 16.66, status: "ANSWERED" },
  { date: "2024-07-28T09:10:15", phone: "+12205557890", campaign: "Home Insurance I : SG00 : RTB", wait: "0:01", connected: null, duration: "0:00:01", revenue: null, status: "MISSED" },
  { date: "2024-07-28T10:25:44", phone: "+15005558901", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:12:15", duration: "0:12:17", revenue: 24.50, status: "ANSWERED" },
  { date: "2024-07-28T11:40:22", phone: "+14005559012", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:08:45", duration: "0:08:48", revenue: 29.75, status: "ANSWERED" },
  { date: "2024-07-28T13:15:55", phone: "+17105550123", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:05:22", duration: "0:05:24", revenue: 18.90, status: "ANSWERED" },
  { date: "2024-07-28T15:30:18", phone: "+17305551234", campaign: "Home Insurance I : SG00 : RTB", wait: "0:15", connected: null, duration: "0:00:15", revenue: null, status: "MISSED" },
  { date: "2024-07-28T16:45:33", phone: "+14205552345", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:09:10", duration: "0:09:12", revenue: 31.20, status: "ANSWERED" },
  { date: "2024-07-29T08:20:11", phone: "+13505553456", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:06:30", duration: "0:06:33", revenue: 32.54, status: "ANSWERED" },
  { date: "2024-07-29T09:35:27", phone: "+12105554567", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:04:15", duration: "0:04:17", revenue: 19.80, status: "ANSWERED" },
  { date: "2024-07-29T10:50:44", phone: "+15005555678", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:11:30", duration: "0:11:32", revenue: 26.40, status: "ANSWERED" },
  { date: "2024-07-29T12:05:19", phone: "+14005556789", campaign: "Home Insurance I : SG00 : RTB", wait: "0:01", connected: null, duration: "0:00:01", revenue: null, status: "MISSED" },
  { date: "2024-07-29T14:20:55", phone: "+17105557890", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:07:55", duration: "0:07:58", revenue: 28.15, status: "ANSWERED" },
  { date: "2024-07-29T15:35:33", phone: "+17305558901", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:05:40", duration: "0:05:42", revenue: 22.60, status: "ANSWERED" },
  { date: "2024-07-29T16:50:08", phone: "+14205559012", campaign: "Home Insurance I : SG00 : RTB", wait: "0:20", connected: null, duration: "0:00:20", revenue: null, status: "MISSED" },
  { date: "2024-07-30T08:15:22", phone: "+13505550123", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:08:20", duration: "0:08:22", revenue: 30.45, status: "ANSWERED" },
  { date: "2024-07-30T09:30:44", phone: "+12105551234", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:03:58", duration: "0:04:00", revenue: 16.66, status: "ANSWERED" },
  { date: "2024-07-30T10:45:15", phone: "+15005552345", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:10:25", duration: "0:10:28", revenue: 25.30, status: "ANSWERED" },
  { date: "2024-07-30T12:00:33", phone: "+14005553456", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:06:15", duration: "0:06:17", revenue: 21.75, status: "ANSWERED" },
  { date: "2024-07-30T13:15:55", phone: "+17105554567", campaign: "Home Insurance I : SG00 : RTB", wait: "0:01", connected: null, duration: "0:00:01", revenue: null, status: "MISSED" },
  { date: "2024-07-30T14:30:18", phone: "+17305555678", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:09:45", duration: "0:09:47", revenue: 34.20, status: "ANSWERED" },
  { date: "2024-07-30T15:45:44", phone: "+14205556789", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:04:30", duration: "0:04:33", revenue: 17.90, status: "ANSWERED" },
  { date: "2024-07-30T17:00:22", phone: "+13505557890", campaign: "Home Insurance I : SG00 : RTB", wait: "0:18", connected: null, duration: "0:00:18", revenue: null, status: "MISSED" },
  { date: "2024-07-31T08:20:11", phone: "+12105558901", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:07:15", duration: "0:07:17", revenue: 27.50, status: "ANSWERED" },
  { date: "2024-07-31T09:05:33", phone: "+15005559012", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:35:39", duration: "0:35:42", revenue: 17.43, status: "ANSWERED" },
  { date: "2024-07-31T10:17:55", phone: "+14026592094", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:00:27", duration: "0:00:30", revenue: null, status: "ANSWERED", metadata: { callerId: "+dynamic", value: "No", time1: 14, time2: 3, time3: 27 } },
  { date: "2024-07-31T11:30:44", phone: "+14005550123", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:00:27", duration: "0:00:30", revenue: null, status: "ANSWERED" },
  { date: "2024-07-31T12:45:15", phone: "+17105551234", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:08:50", duration: "0:08:52", revenue: 29.80, status: "ANSWERED" },
  { date: "2024-07-31T14:00:33", phone: "+17305552345", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:05:15", duration: "0:05:17", revenue: 20.65, status: "ANSWERED" },
  { date: "2024-07-31T15:15:55", phone: "+14205553456", campaign: "Home Insurance I : SG00 : RTB", wait: "0:01", connected: null, duration: "0:00:01", revenue: null, status: "MISSED" },
  { date: "2024-07-31T16:30:18", phone: "+13505554567", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:12:40", duration: "0:12:43", revenue: 35.10, status: "ANSWERED" },
  { date: "2024-07-27T03:15:22", phone: "+15057123456", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:06:45", duration: "0:06:47", revenue: 23.40, status: "ANSWERED" },
  { date: "2024-07-27T05:40:44", phone: "+17109876543", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:04:20", duration: "0:04:23", revenue: 18.25, status: "ANSWERED" },
  { date: "2024-07-27T07:55:15", phone: "+14208765432", campaign: "Home Insurance I : SG00 : RTB", wait: "0:12", connected: null, duration: "0:00:12", revenue: null, status: "MISSED" },
  { date: "2024-07-28T08:10:33", phone: "+13507654321", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:09:30", duration: "0:09:32", revenue: 31.85, status: "ANSWERED" },
  { date: "2024-07-28T12:25:55", phone: "+12106543210", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:07:05", duration: "0:07:07", revenue: 26.70, status: "ANSWERED" },
  { date: "2024-07-29T07:40:18", phone: "+15005432109", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:05:55", duration: "0:05:58", revenue: 22.15, status: "ANSWERED" },
  { date: "2024-07-29T11:55:44", phone: "+14004321098", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:10:10", duration: "0:10:12", revenue: 28.90, status: "ANSWERED" },
  { date: "2024-07-30T07:10:22", phone: "+17103210987", campaign: "Home Insurance I : SG00 : RTB", wait: "0:01", connected: null, duration: "0:00:01", revenue: null, status: "MISSED" },
  { date: "2024-07-30T11:25:11", phone: "+17302109876", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:08:35", duration: "0:08:37", revenue: 30.20, status: "ANSWERED" },
  { date: "2024-07-31T07:40:33", phone: "+14201098765", campaign: "Home Insurance I : SG00 : RTB", wait: "0:03", connected: "0:06:20", duration: "0:06:23", revenue: 24.55, status: "ANSWERED" },
  { date: "2024-07-31T13:55:15", phone: "+13500987654", campaign: "Home Insurance I : SG00 : RTB", wait: "0:02", connected: "0:11:45", duration: "0:11:47", revenue: 33.40, status: "ANSWERED" },
];

async function main() {
  await prisma.notification.deleteMany();
  await prisma.callNote.deleteMany();
  await prisma.call.deleteMany();
  await prisma.report.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const buyerHash = await bcrypt.hash("buyer123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);

  const buyer = await prisma.user.create({
    data: {
      email: "buyer@company.com",
      passwordHash: buyerHash,
      name: "John Buyer",
      role: "BUYER",
      companyName: "Acme Insurance Corp",
      lastLoginAt: new Date(),
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@company.com",
      passwordHash: adminHash,
      name: "Admin User",
      role: "ADMIN",
      companyName: "Acme Insurance Corp",
    },
  });

  for (let i = 0; i < calls.length; i++) {
    const c = calls[i];
    const ac = areaCode(c.phone);
    const ts = new Date(c.date);
    await prisma.call.create({
      data: {
        callId: `CALL-${ts.toISOString().slice(0, 10).replace(/-/g, "")}-${String(i + 1).padStart(4, "0")}`,
        phoneNumber: c.phone,
        campaign: c.campaign,
        direction: "Inbound",
        timestamp: ts,
        duration: parseTime(c.duration),
        waitTime: parseTime(c.wait),
        connectedTime: c.connected ? parseTime(c.connected) : null,
        status: c.status,
        buyer: "Acme Insurance Corp",
        agent: ["Sarah Johnson", "Mike Chen", "Lisa Park", "David Kim", "Emma Wilson"][i % 5],
        state: stateFromAreaCode(ac),
        areaCode: ac,
        recordingUrl: c.status === "ANSWERED" ? `https://recordings.example.com/call-${i + 1}.mp3` : null,
        disposition: c.status === "ANSWERED" ? ["Interested", "Callback", "Not Interested", "Qualified", "Transferred"][i % 5] : null,
        revenue: c.revenue,
        metadata: (c as { metadata?: Record<string, unknown> }).metadata ? JSON.stringify((c as { metadata?: Record<string, unknown> }).metadata) : null,
      },
    });
  }

  const summaryStats = JSON.stringify({
    totalCalls: calls.length,
    answered: calls.filter((c) => c.status === "ANSWERED").length,
    missed: calls.filter((c) => c.status === "MISSED").length,
    totalRevenue: calls.reduce((s, c) => s + (c.revenue || 0), 0),
  });

  const reportData = {
    reportId: "RPT-20240731-001",
    generatedBy: "System Admin",
    generatedAt: new Date("2024-07-31T18:00:00"),
    generationTimeMs: 2340,
    callCount: calls.length,
    campaigns: JSON.stringify(["Home Insurance I : SG00 : RTB"]),
    summaryStats,
  };

  const sha256Hash = computeReportHash(reportData.summaryStats, reportData.generatedAt, reportData.callCount);

  await prisma.report.create({
    data: {
      ...reportData,
      sha256Hash,
      verificationToken: crypto.randomBytes(16).toString("hex"),
    },
  });

  const notifications = [
    { type: "REPORT_GENERATED", title: "New Report Generated", message: "Weekly call report RPT-20240731-001 is ready for review.", link: "/buyer/reports" },
    { type: "CALLS_IMPORTED", title: "New Calls Imported", message: "45 new inbound calls were imported from Home Insurance campaign.", link: "/buyer/calls" },
    { type: "WEEKLY_REPORT", title: "Weekly Report Available", message: "Your weekly analytics report for Jul 27 - Jul 31 is now available.", link: "/buyer/reports" },
    { type: "REPORT_DOWNLOADED", title: "Report Downloaded", message: "Report RPT-20240731-001 was downloaded as PDF.", link: "/buyer/reports" },
    { type: "VERIFICATION_COMPLETED", title: "Verification Completed", message: "Report RPT-20240731-001 verified successfully.", link: "/buyer/verification" },
  ];

  for (const n of notifications) {
    await prisma.notification.create({ data: { ...n, userId: buyer.id } });
  }

  console.log("Seed completed: 2 users, 45 calls (all Inbound), 1 report, 5 notifications");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
