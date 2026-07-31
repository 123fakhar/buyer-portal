"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Camera, Download } from "lucide-react";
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
  state: string | null;
  areaCode: string | null;
  disposition: string | null;
  revenue: number | null;
  metadata: string | null;
}

function buildFields(call: CallDetail, meta: Record<string, unknown> | null) {
  const fields: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: "Call ID", value: call.callId },
    { label: "Phone Number", value: formatPhone(call.phoneNumber) },
    { label: "Campaign", value: call.campaign },
    { label: "Direction", value: "Inbound", highlight: true },
    { label: "Date & Time", value: format(new Date(call.timestamp), "MMM dd, yyyy hh:mm:ss a") },
    { label: "Total Duration", value: formatDuration(call.duration) },
    { label: "Wait Time", value: call.waitTime != null ? formatDuration(call.waitTime) : "—" },
    { label: "Connected Time", value: call.connectedTime != null ? formatDuration(call.connectedTime) : "—" },
    { label: "Status", value: call.status },
    { label: "State", value: call.state || "—" },
    { label: "Area Code", value: call.areaCode || "—" },
    { label: "Buyer", value: call.buyer || "—" },
    { label: "Disposition", value: call.disposition || "—" },
    { label: "Revenue", value: call.revenue != null ? `$${call.revenue.toFixed(2)}` : "—" },
  ];

  if (meta) {
    if (meta.callerId) fields.push({ label: "Caller ID / Source", value: String(meta.callerId) });
    if (meta.value) fields.push({ label: "Value", value: String(meta.value) });
    if (meta.time1 != null) fields.push({ label: "Time 1", value: formatDuration(Number(meta.time1)) });
    if (meta.time2 != null) fields.push({ label: "Time 2", value: formatDuration(Number(meta.time2)) });
    if (meta.time3 != null) fields.push({ label: "Time 3", value: formatDuration(Number(meta.time3)) });
  }

  return fields;
}

function RecordCard({ call, fields }: { call: CallDetail; fields: ReturnType<typeof buildFields> }) {
  const isAnswered = call.status === "ANSWERED";

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 672,
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        backgroundColor: "#ffffff",
        boxShadow: "0 20px 50px rgba(0,0,0,0.12)",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#0f172a",
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%)",
          padding: "24px 32px",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 4px" }}>
              Inbound Call Record
            </p>
            <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{formatPhone(call.phoneNumber)}</h2>
            <p style={{ fontSize: 14, color: "#64748b", margin: "4px 0 0" }}>{call.callId}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
            <span style={{ background: "#dbeafe", color: "#2563eb", fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 9999 }}>
              Inbound
            </span>
            <span
              style={{
                background: isAnswered ? "#dcfce7" : "#fee2e2",
                color: isAnswered ? "#16a34a" : "#dc2626",
                fontSize: 12,
                fontWeight: 600,
                padding: "4px 12px",
                borderRadius: 9999,
              }}
            >
              {call.status}
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: 32 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 32px" }}>
          {fields.map((field) => (
            <div key={field.label} style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 4px" }}>
                {field.label}
              </p>
              <p style={{ fontSize: 14, fontWeight: 600, margin: 0, color: field.highlight ? "#6366f1" : "#0f172a" }}>
                {field.value}
              </p>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 32,
            paddingTop: 24,
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11,
            color: "#94a3b8",
          }}
        >
          <span>Buyer Portal — Call Analytics</span>
          <span>{format(new Date(), "MMM dd, yyyy HH:mm")}</span>
        </div>
      </div>
    </div>
  );
}

export function CallRecordView() {
  const params = useParams();
  const router = useRouter();
  const recordRef = useRef<HTMLDivElement>(null);
  const [call, setCall] = useState<CallDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/buyer/calls/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setCall(data);
        setLoading(false);
      });
  }, [params.id]);

  async function saveAsImage() {
    if (!recordRef.current || !call) return;
    setSaving(true);
    setError("");

    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(recordRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        skipFonts: true,
      });

      const link = document.createElement("a");
      link.download = `call-record-${call.phoneNumber.replace(/\D/g, "")}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("PNG export failed:", err);
      setError("Failed to save PNG. Please use your browser screenshot tool instead.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Skeleton className="h-[600px] w-full max-w-2xl rounded-2xl" />
      </div>
    );
  }

  if (!call) return <p className="text-center text-muted-foreground">Call not found</p>;

  const meta = call.metadata ? JSON.parse(call.metadata) : null;
  const fields = buildFields(call, meta);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Call Record</h1>
            <p className="text-muted-foreground text-sm">Full record — ready for screenshot or download</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={saveAsImage} disabled={saving}>
            <Download className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save as PNG"}
          </Button>
        </div>
      </motion.div>

      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}

      <div className="flex justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-2xl flex justify-center"
        >
          <div ref={recordRef}>
            <RecordCard call={call} fields={fields} />
          </div>
        </motion.div>
      </div>

      <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
        <Camera className="h-4 w-4" />
        Use &quot;Save as PNG&quot; or take a screenshot of the record card above
      </p>
    </div>
  );
}
