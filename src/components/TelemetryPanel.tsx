import { useEffect, useState, useRef } from "react";
import { Activity, ArrowDown, ArrowUp, BarChart3 } from "lucide-react";

interface LogEntry {
  id: number;
  time: string;
  type: "intercept" | "block" | "pass" | "alert";
  protocol: string;
  src: string;
  dst: string;
  size: number;
}

interface TelemetryPanelProps {
  isJamming: boolean;
  protocol: string;
  frequency: number;
}

const protocols = ["TCP", "UDP", "ICMP"];

function generateLog(id: number, isJamming: boolean, targetProtocol: string): LogEntry {
  const proto = protocols[Math.floor(Math.random() * protocols.length)];
  const now = new Date();
  return {
    id,
    time: now.toLocaleTimeString("en-US", { hour12: false }),
    type: isJamming && (targetProtocol === "ALL" || targetProtocol === proto)
      ? Math.random() > 0.3 ? "block" : "intercept"
      : Math.random() > 0.95 ? "alert" : "pass",
    protocol: proto,
    src: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    dst: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    size: Math.floor(Math.random() * 1500) + 64,
  };
}

export default function TelemetryPanel({ isJamming, protocol, frequency }: TelemetryPanelProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [packetCount, setPacketCount] = useState(0);
  const [blockedCount, setBlockedCount] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const entry = generateLog(idRef.current++, isJamming, protocol);
      setLogs((prev) => [entry, ...prev].slice(0, 50));
      setPacketCount((p) => p + 1);
      if (entry.type === "block") setBlockedCount((b) => b + 1);
    }, isJamming ? 200 : 800);
    return () => clearInterval(interval);
  }, [isJamming, protocol]);

  const signalStrength = isJamming ? Math.max(5, 100 - Math.random() * 80) : 85 + Math.random() * 15;
  const noiseFloor = isJamming ? -40 + Math.random() * 20 : -90 + Math.random() * 5;

  const typeColor = (t: string) =>
    t === "pass" ? "text-primary"
    : t === "block" ? "text-destructive"
    : t === "intercept" ? "text-signal-amber"
    : "text-signal-blue";

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b border-border">
        <Activity className="w-5 h-5 text-secondary" />
        <h2 className="font-mono text-sm font-semibold text-foreground tracking-wider uppercase">
          Live Telemetry
        </h2>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2 p-4 border-b border-border">
        <MetricCard label="PACKETS" value={packetCount.toLocaleString()} icon={<ArrowUp className="w-3 h-3" />} color="text-primary" />
        <MetricCard label="BLOCKED" value={blockedCount.toLocaleString()} icon={<ArrowDown className="w-3 h-3" />} color="text-destructive" />
        <MetricCard label="SIGNAL" value={`${signalStrength.toFixed(0)}%`} icon={<BarChart3 className="w-3 h-3" />} color="text-secondary" />
        <MetricCard label="NOISE" value={`${noiseFloor.toFixed(0)} dBm`} icon={<Activity className="w-3 h-3" />} color="text-signal-amber" />
      </div>

      {/* Signal Strength Bars */}
      <div className="px-4 py-3 border-b border-border">
        <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">Signal Strength</div>
        <div className="flex items-end gap-1 h-8">
          {Array.from({ length: 20 }, (_, i) => {
            const height = isJamming
              ? Math.random() * 100
              : 60 + Math.sin(i * 0.5) * 30 + Math.random() * 10;
            return (
              <div
                key={i}
                className={`flex-1 rounded-sm transition-all duration-100 ${
                  isJamming ? (Math.random() > 0.5 ? "bg-destructive" : "bg-signal-amber") : "bg-primary"
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      </div>

      {/* Frequency Display */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Active Freq</span>
        <span className="font-mono text-sm text-secondary font-semibold">{frequency} MHz</span>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="px-4 py-2 border-b border-border">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Packet Log</span>
        </div>
        <div ref={logRef} className="flex-1 overflow-y-auto px-2 py-1 space-y-px">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-2 px-2 py-1 hover:bg-surface-elevated rounded text-[11px] font-mono">
              <span className="text-muted-foreground w-16 shrink-0">{log.time}</span>
              <span className={`w-5 shrink-0 font-semibold ${typeColor(log.type)}`}>
                {log.type === "pass" ? "→" : log.type === "block" ? "✕" : log.type === "intercept" ? "⚡" : "!"}
              </span>
              <span className="text-foreground w-8 shrink-0">{log.protocol}</span>
              <span className="text-muted-foreground truncate">{log.src}</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-muted-foreground truncate">{log.dst}</span>
              <span className="text-muted-foreground ml-auto shrink-0">{log.size}B</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-surface-elevated rounded p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">
        <span className={color}>{icon}</span>
        {label}
      </div>
      <div className={`font-mono text-lg font-bold ${color}`}>{value}</div>
    </div>
  );
}
