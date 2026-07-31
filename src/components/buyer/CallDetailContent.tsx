"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Phone, Clock, MapPin, User, Headphones, Camera } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration, formatPhone } from "@/lib/utils";
import { format } from "date-fns";

interface CallDetail {
  id: string;
  callId: string;
  phoneNumber: string;
  campaign: string;
  direction: string;
  timestamp: string;
  duration: number;
  waitTime: number | null;
  connectedTime: number | null;
  status: string;
  buyer: string | null;
  agent: string | null;
  state: string | null;
  areaCode: string | null;
  disposition: string | null;
  revenue: number | null;
  metadata: string | null;
  notes: Array<{ id: string; content: string; author: string; createdAt: string }>;
}

export function CallDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [call, setCall] = useState<CallDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/buyer/calls/${params.id}`)
      .then((r) => r.json())
      .then((data) => { setCall(data); setLoading(false); });
  }, [params.id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!call) return <p>Call not found</p>;

  const meta = call.metadata ? JSON.parse(call.metadata) : null;

  const timeline = [
    { label: "Call Initiated", time: call.timestamp, icon: Phone },
    ...(call.waitTime ? [{ label: "Connected", time: `Wait: ${formatDuration(call.waitTime)}`, icon: Headphones }] : []),
    ...(call.connectedTime ? [{ label: "Call Ended", time: `Duration: ${formatDuration(call.connectedTime)}`, icon: Clock }] : []),
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{call.callId}</h1>
          <p className="text-muted-foreground">{formatPhone(call.phoneNumber)}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push(`/buyer/calls/${call.id}/record`)}>
            <Camera className="h-4 w-4 mr-2" />
            View Record
          </Button>
          <Badge variant="info">{call.direction}</Badge>
          <Badge variant={call.status === "ANSWERED" ? "success" : "destructive"}>{call.status}</Badge>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: "Phone Number", value: formatPhone(call.phoneNumber), icon: Phone },
          { title: "Campaign", value: call.campaign, icon: MapPin },
          { title: "Timestamp", value: format(new Date(call.timestamp), "MMM dd, yyyy HH:mm:ss"), icon: Clock },
          { title: "Duration", value: formatDuration(call.duration), icon: Clock },
          { title: "Agent", value: call.agent || "—", icon: User },
          { title: "State", value: call.state || "—", icon: MapPin },
          { title: "Disposition", value: call.disposition || "—", icon: Headphones },
          { title: "Revenue", value: call.revenue ? `$${call.revenue.toFixed(2)}` : "—", icon: Phone },
          { title: "Buyer", value: call.buyer || "—", icon: User },
        ].map((item, i) => (
          <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <item.icon className="h-4 w-4" />
                  <span className="text-xs font-medium">{item.title}</span>
                </div>
                <p className="font-semibold truncate">{item.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {meta && (
        <Card>
          <CardHeader><CardTitle className="text-base">Call Metadata</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(meta).map(([key, value]) => (
                <div key={key} className="p-3 rounded-xl bg-muted/30">
                  <p className="text-xs text-muted-foreground capitalize">{key}</p>
                  <p className="font-semibold mt-1">{String(value)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {timeline.map((event, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <event.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-sm">{event.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {typeof event.time === "string" && !event.time.includes("Wait") && !event.time.includes("Duration")
                      ? format(new Date(event.time), "HH:mm:ss")
                      : event.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
