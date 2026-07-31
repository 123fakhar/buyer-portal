import { db } from "./db";
import {
  startOfDay,
  startOfWeek,
  startOfMonth,
  format,
  getHours,
  subDays,
} from "date-fns";

export async function getDashboardStats() {
  const calls = await db.call.findMany({ orderBy: { timestamp: "desc" } });
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);

  const answered = calls.filter((c) => c.status === "ANSWERED");
  const missed = calls.filter((c) => c.status === "MISSED");
  const inbound = calls.filter((c) => c.direction === "Inbound");

  const avgDuration =
    answered.length > 0
      ? Math.round(answered.reduce((s, c) => s + c.duration, 0) / answered.length)
      : 0;

  const avgWait =
    calls.filter((c) => c.waitTime).length > 0
      ? Math.round(
          calls.filter((c) => c.waitTime).reduce((s, c) => s + (c.waitTime || 0), 0) /
            calls.filter((c) => c.waitTime).length
        )
      : 0;

  const campaignCounts: Record<string, number> = {};
  const stateCounts: Record<string, number> = {};
  for (const c of calls) {
    campaignCounts[c.campaign] = (campaignCounts[c.campaign] || 0) + 1;
    if (c.state) stateCounts[c.state] = (stateCounts[c.state] || 0) + 1;
  }

  const topCampaign = Object.entries(campaignCounts).sort((a, b) => b[1] - a[1])[0];
  const topState = Object.entries(stateCounts).sort((a, b) => b[1] - a[1])[0];

  return {
    totalCalls: calls.length,
    inboundCalls: inbound.length,
    answeredCalls: answered.length,
    missedCalls: missed.length,
    avgDuration,
    avgWait,
    answerRate: calls.length > 0 ? Math.round((answered.length / calls.length) * 100) : 0,
    callsToday: calls.filter((c) => c.timestamp >= todayStart).length,
    callsThisWeek: calls.filter((c) => c.timestamp >= weekStart).length,
    callsThisMonth: calls.filter((c) => c.timestamp >= monthStart).length,
    newestCall: calls[0] || null,
    mostActiveCampaign: topCampaign ? { name: topCampaign[0], count: topCampaign[1] } : null,
    mostActiveState: topState ? { name: topState[0], count: topState[1] } : null,
  };
}

export async function getChartData() {
  const calls = await db.call.findMany({ orderBy: { timestamp: "asc" } });

  const dailyMap: Record<string, number> = {};
  const hourlyMap: Record<number, number> = {};
  const campaignMap: Record<string, { calls: number; revenue: number; duration: number }> = {};
  const stateMap: Record<string, number> = {};
  const areaCodeMap: Record<string, number> = {};
  const phoneMap: Record<string, number> = {};
  const durationBuckets = { "0-30s": 0, "30s-2m": 0, "2m-5m": 0, "5m+": 0 };

  for (const c of calls) {
    const day = format(c.timestamp, "MMM dd");
    dailyMap[day] = (dailyMap[day] || 0) + 1;

    const hour = getHours(c.timestamp);
    hourlyMap[hour] = (hourlyMap[hour] || 0) + 1;

    if (!campaignMap[c.campaign]) campaignMap[c.campaign] = { calls: 0, revenue: 0, duration: 0 };
    campaignMap[c.campaign].calls++;
    campaignMap[c.campaign].revenue += c.revenue || 0;
    campaignMap[c.campaign].duration += c.duration;

    if (c.state) stateMap[c.state] = (stateMap[c.state] || 0) + 1;
    if (c.areaCode) areaCodeMap[c.areaCode] = (areaCodeMap[c.areaCode] || 0) + 1;
    phoneMap[c.phoneNumber] = (phoneMap[c.phoneNumber] || 0) + 1;

    if (c.duration <= 30) durationBuckets["0-30s"]++;
    else if (c.duration <= 120) durationBuckets["30s-2m"]++;
    else if (c.duration <= 300) durationBuckets["2m-5m"]++;
    else durationBuckets["5m+"]++;
  }

  const dailyVolume = Object.entries(dailyMap).map(([date, count]) => ({ date, count }));
  const hourlyDistribution = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    count: hourlyMap[i] || 0,
  }));

  const weeklyVolume = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const day = format(d, "EEE");
    const count = calls.filter((c) => format(c.timestamp, "yyyy-MM-dd") === format(d, "yyyy-MM-dd")).length;
    return { day, count };
  });

  const monthlyVolume = Array.from({ length: 4 }, (_, i) => {
    const d = subDays(new Date(), (3 - i) * 7);
    return { week: `W${i + 1}`, count: Math.floor(calls.length / 4) + (i === 3 ? calls.length % 4 : 0) };
  });

  const topCampaigns = Object.entries(campaignMap)
    .map(([name, data]) => ({ name: name.slice(0, 20), calls: data.calls, revenue: data.revenue }))
    .sort((a, b) => b.calls - a.calls)
    .slice(0, 5);

  const topStates = Object.entries(stateMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topAreaCodes = Object.entries(areaCodeMap)
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topPhones = Object.entries(phoneMap)
    .map(([phone, count]) => ({ phone, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const avgDurationByCampaign = Object.entries(campaignMap)
    .map(([name, data]) => ({
      name: name.slice(0, 20),
      avgDuration: data.calls > 0 ? Math.round(data.duration / data.calls) : 0,
    }))
    .slice(0, 5);

  const durationDistribution = Object.entries(durationBuckets).map(([range, count]) => ({
    range,
    count,
  }));

  const inboundPie = [
    { name: "Inbound", value: calls.filter((c) => c.direction === "Inbound").length },
  ];

  const latestCalls = calls.slice(-10).reverse().map((c) => ({
    id: c.id,
    callId: c.callId,
    phone: c.phoneNumber,
    campaign: c.campaign.slice(0, 25),
    status: c.status,
    duration: c.duration,
    timestamp: c.timestamp.toISOString(),
  }));

  return {
    dailyVolume,
    weeklyVolume,
    monthlyVolume,
    hourlyDistribution,
    durationDistribution,
    topCampaigns,
    topStates,
    topAreaCodes,
    topPhones,
    avgDurationByCampaign,
    inboundPie,
    latestCalls,
  };
}
