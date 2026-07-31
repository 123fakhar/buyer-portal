"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Download, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration, formatPhone } from "@/lib/utils";
import { format } from "date-fns";

interface Call {
  id: string;
  callId: string;
  phoneNumber: string;
  campaign: string;
  direction: string;
  timestamp: string;
  duration: number;
  status: string;
  buyer: string | null;
  agent: string | null;
  state: string | null;
}

export function CallExplorerContent() {
  const router = useRouter();
  const [calls, setCalls] = useState<Call[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const limit = 25;

  const fetchCalls = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit), sort: "timestamp", order: "desc" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);

    const res = await fetch(`/api/buyer/calls?${params}`);
    const data = await res.json();
    setCalls(data.calls || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchCalls, search ? 150 : 0);
    return () => clearTimeout(timer);
  }, [fetchCalls, search]);

  const totalPages = Math.ceil(total / limit);

  function exportCSV() {
    const headers = ["Call ID", "Phone", "Campaign", "Direction", "Timestamp", "Duration", "Status", "Buyer", "State"];
    const rows = calls.map((c) => [
      c.callId, c.phoneNumber, c.campaign, c.direction,
      format(new Date(c.timestamp), "yyyy-MM-dd HH:mm:ss"),
      formatDuration(c.duration), c.status, c.buyer || "", c.state || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calls-export.csv";
    a.click();
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Call Explorer</h1>
        <p className="text-muted-foreground mt-1">Search and explore all inbound calls</p>
      </motion.div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search phone, call ID, campaign..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10"
              />
            </div>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="h-10 rounded-xl border border-border bg-background/50 px-3 text-sm"
            >
              <option value="">All Status</option>
              <option value="ANSWERED">Answered</option>
              <option value="MISSED">Missed</option>
            </select>
            <Button variant="outline" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Phone Number</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Call ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Campaign</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Direction</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Timestamp</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Duration</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden lg:table-cell">State</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground w-24">Record</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={8} className="p-4"><Skeleton className="h-8 w-full" /></td></tr>
                  ))
                ) : calls.length === 0 ? (
                  <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No calls found</td></tr>
                ) : (
                  calls.map((call) => (
                    <tr
                      key={call.id}
                      onClick={() => router.push(`/buyer/calls/${call.id}`)}
                      className="border-b border-border/50 hover:bg-accent/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium">{formatPhone(call.phoneNumber)}</td>
                      <td className="py-3 px-4 text-primary">{call.callId}</td>
                      <td className="py-3 px-4 truncate max-w-[180px]">{call.campaign}</td>
                      <td className="py-3 px-4"><Badge variant="info">{call.direction}</Badge></td>
                      <td className="py-3 px-4 whitespace-nowrap">{format(new Date(call.timestamp), "MMM dd, HH:mm")}</td>
                      <td className="py-3 px-4">{formatDuration(call.duration)}</td>
                      <td className="py-3 px-4">
                        <Badge variant={call.status === "ANSWERED" ? "success" : "destructive"}>{call.status}</Badge>
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell">{call.state}</td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/buyer/calls/${call.id}/record`);
                          }}
                        >
                          <Camera className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between p-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
