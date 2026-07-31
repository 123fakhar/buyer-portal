"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  PhoneIncoming,
  PhoneCall,
  PhoneMissed,
  Clock,
  Timer,
  Percent,
  Calendar,
  TrendingUp,
  MapPin,
  Megaphone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration } from "@/lib/utils";
import { DashboardCharts } from "./DashboardCharts";

interface Stats {
  totalCalls: number;
  inboundCalls: number;
  answeredCalls: number;
  missedCalls: number;
  avgDuration: number;
  avgWait: number;
  answerRate: number;
  callsToday: number;
  callsThisWeek: number;
  callsThisMonth: number;
  newestCall: { callId: string; timestamp: string; phoneNumber: string } | null;
  mostActiveCampaign: { name: string; count: number } | null;
  mostActiveState: { name: string; count: number } | null;
}

const kpiConfig = [
  { key: "totalCalls", label: "Total Calls", icon: Phone, color: "text-blue-500" },
  { key: "inboundCalls", label: "Inbound Calls", icon: PhoneIncoming, color: "text-indigo-500" },
  { key: "answeredCalls", label: "Answered Calls", icon: PhoneCall, color: "text-emerald-500" },
  { key: "missedCalls", label: "Missed Calls", icon: PhoneMissed, color: "text-red-500" },
  { key: "avgDuration", label: "Avg Call Duration", icon: Clock, color: "text-amber-500", format: "duration" },
  { key: "avgWait", label: "Avg Wait Time", icon: Timer, color: "text-orange-500", format: "duration" },
  { key: "answerRate", label: "Answer Rate", icon: Percent, color: "text-purple-500", format: "percent" },
  { key: "callsToday", label: "Calls Today", icon: Calendar, color: "text-cyan-500" },
  { key: "callsThisWeek", label: "Calls This Week", icon: TrendingUp, color: "text-teal-500" },
  { key: "callsThisMonth", label: "Calls This Month", icon: Calendar, color: "text-sky-500" },
];

export function DashboardContent() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [charts, setCharts] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/buyer/dashboard")
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats);
        setCharts(data.charts);
        setLoading(false);
      });
  }, []);

  function formatValue(key: string, value: unknown, format?: string) {
    if (format === "duration") return formatDuration(value as number);
    if (format === "percent") return `${value}%`;
    return String(value);
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Real-time call analytics overview</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpiConfig.map((kpi, i) => (
          <motion.div
            key={kpi.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
              <CardContent className="p-4">
                {loading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                      <p className="text-2xl font-bold mt-1">
                        {formatValue(kpi.key, stats?.[kpi.key as keyof Stats], kpi.format)}
                      </p>
                    </div>
                    <div className={`p-2 rounded-xl bg-muted/50 ${kpi.color}`}>
                      <kpi.icon className="h-5 w-5" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {!loading && stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Newest Call</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">{stats.newestCall?.callId}</p>
              <p className="text-sm text-muted-foreground">{stats.newestCall?.phoneNumber}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Megaphone className="h-4 w-4" /> Most Active Campaign
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold truncate">{stats.mostActiveCampaign?.name}</p>
              <p className="text-sm text-muted-foreground">{stats.mostActiveCampaign?.count} calls</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Most Active State
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">{stats.mostActiveState?.name}</p>
              <p className="text-sm text-muted-foreground">{stats.mostActiveState?.count} calls</p>
            </CardContent>
          </Card>
        </div>
      )}

      {charts && <DashboardCharts charts={charts} loading={loading} />}
    </div>
  );
}
