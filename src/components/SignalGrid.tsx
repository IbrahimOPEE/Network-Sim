import { useEffect, useState, useRef, useMemo } from "react";

interface NetworkNode {
  id: number;
  x: number;
  y: number;
  status: "online" | "jammed" | "offline";
  ssid: string;
  mac: string;
  channel: number;
  signal: number;
  encryption: string;
  type: "router" | "ap" | "client" | "iot" | "server";
}

const fakeNetworks: Omit<NetworkNode, "status" | "signal">[] = [
  { id: 0, x: 48, y: 42, ssid: "HOME-NET-5G", mac: "A4:CF:12:B8:3E:9A", channel: 36, encryption: "WPA3", type: "router" },
  { id: 1, x: 35, y: 28, ssid: "TP-LINK_D4F2", mac: "50:C7:BF:D4:F2:01", channel: 6, encryption: "WPA2", type: "ap" },
  { id: 2, x: 62, y: 35, ssid: "NETGEAR-Guest", mac: "C4:04:15:7A:22:BE", channel: 11, encryption: "OPEN", type: "ap" },
  { id: 3, x: 28, y: 55, ssid: "Linksys07832", mac: "20:AA:4B:12:60:CC", channel: 1, encryption: "WPA2", type: "router" },
  { id: 4, x: 70, y: 58, ssid: "IoT_Hub_Cam3", mac: "DC:A6:32:FF:12:04", channel: 6, encryption: "WPA2", type: "iot" },
  { id: 5, x: 55, y: 70, ssid: "ASUS_RT-AX86U", mac: "04:D4:C4:5B:A1:77", channel: 44, encryption: "WPA3", type: "router" },
  { id: 6, x: 22, y: 40, ssid: "xfinitywifi", mac: "62:22:32:B1:C3:D5", channel: 1, encryption: "OPEN", type: "ap" },
  { id: 7, x: 75, y: 25, ssid: "DIRECT-roku", mac: "B0:A7:B9:44:55:12", channel: 149, encryption: "WPA2", type: "client" },
  { id: 8, x: 40, y: 72, ssid: "HP-Print-A3", mac: "3C:2A:F4:0A:A3:01", channel: 6, encryption: "WPA2", type: "iot" },
  { id: 9, x: 18, y: 68, ssid: "SEC_LinkSrv", mac: "00:1A:2B:3C:4D:5E", channel: 48, encryption: "WPA3-ENT", type: "server" },
  { id: 10, x: 82, y: 45, ssid: "AndroidAP_7x", mac: "F8:E4:3B:12:7C:AA", channel: 6, encryption: "WPA2", type: "client" },
  { id: 11, x: 58, y: 20, ssid: "Nest-Thermostat", mac: "18:B4:30:CC:DD:EE", channel: 11, encryption: "WPA2", type: "iot" },
];

// SVG path for a stylized city/area map outline (abstract street grid)
const mapPaths = [
  // Main roads
  "M 10,50 L 90,50", "M 50,10 L 50,90",
  "M 10,30 L 90,30", "M 10,70 L 90,70",
  "M 30,10 L 30,90", "M 70,10 L 70,90",
  // Secondary roads
  "M 10,15 L 50,15 L 50,10", "M 55,15 L 90,15",
  "M 10,85 L 40,85 L 40,90", "M 60,85 L 90,85",
  "M 15,10 L 15,50", "M 85,10 L 85,50",
  "M 15,55 L 15,90", "M 85,55 L 85,90",
  // Diagonal connectors
  "M 30,30 L 40,20", "M 70,30 L 60,20",
  "M 30,70 L 40,80", "M 70,70 L 60,80",
  // Curves (roundabouts/intersections)
  "M 45,45 Q 50,40 55,45 Q 50,50 45,45",
  // Extra detail roads
  "M 20,35 L 40,35", "M 60,35 L 80,35",
  "M 20,65 L 40,65", "M 60,65 L 80,65",
  "M 35,20 L 35,40", "M 65,20 L 65,40",
  "M 35,60 L 35,80", "M 65,60 L 65,80",
  // Small blocks
  "M 22,22 L 28,22 L 28,28 L 22,28 Z",
  "M 72,22 L 78,22 L 78,28 L 72,28 Z",
  "M 22,72 L 28,72 L 28,78 L 22,78 Z",
  "M 72,72 L 78,72 L 78,78 L 72,78 Z",
  "M 42,42 L 48,42 L 48,48 L 42,48 Z",
  "M 52,52 L 58,52 L 58,58 L 52,58 Z",
];

interface SignalGridProps {
  isJamming: boolean;
  frequency: number;
  amplitude: number;
}

export default function SignalGrid({ isJamming, frequency, amplitude }: SignalGridProps) {
  const [nodes, setNodes] = useState<NetworkNode[]>(() =>
    fakeNetworks.map((n) => ({ ...n, status: "online" as const, signal: -(Math.floor(Math.random() * 40) + 30) }))
  );
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  const [scanAngle, setScanAngle] = useState(0);
  const [time, setTime] = useState(new Date());

  // Radar sweep
  useEffect(() => {
    const interval = setInterval(() => {
      setScanAngle((a) => (a + 2) % 360);
      setTime(new Date());
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Node status updates
  useEffect(() => {
    const interval = setInterval(() => {
      setNodes((prev) =>
        prev.map((node) => ({
          ...node,
          status: isJamming
            ? Math.random() < (amplitude / 100) * 0.75 ? "jammed"
              : Math.random() < 0.1 ? "offline" : "online"
            : Math.random() < 0.03 ? "offline" : "online",
          signal: isJamming
            ? -(Math.floor(Math.random() * 60) + 50)
            : -(Math.floor(Math.random() * 30) + 25),
        }))
      );
    }, isJamming ? 200 : 1200);
    return () => clearInterval(interval);
  }, [isJamming, amplitude]);

  const userLocation = { x: 50, y: 50 };

  const typeIcon = (type: string) => {
    switch (type) {
      case "router": return "◆";
      case "ap": return "▲";
      case "client": return "●";
      case "iot": return "■";
      case "server": return "⬟";
      default: return "●";
    }
  };

  const statusColor = (s: string) =>
    s === "online" ? "hsl(var(--signal-green))"
    : s === "jammed" ? "hsl(var(--signal-red))"
    : "hsl(var(--muted-foreground))";

  return (
    <div className="flex-1 relative overflow-hidden bg-[hsl(0,0%,2%)]">
      {/* Coordinate grid */}
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.3" opacity="0.08" />
          </pattern>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <rect width="80" height="80" fill="url(#smallGrid)" />
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.5" opacity="0.15" />
          </pattern>
          <radialGradient id="scanGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(160,84%,39%)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="hsl(160,84%,39%)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jamGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(0,84%,60%)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="hsl(0,84%,60%)" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Map outline layer */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        {/* Map street grid */}
        {mapPaths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={isJamming ? "hsl(0,84%,60%)" : "hsl(160,84%,39%)"}
            strokeWidth="0.15"
            opacity={isJamming ? 0.15 + Math.random() * 0.1 : 0.2}
          />
        ))}

        {/* Radar sweep */}
        <circle cx={userLocation.x} cy={userLocation.y} r="35" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.1" opacity="0.2" />
        <circle cx={userLocation.x} cy={userLocation.y} r="25" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.1" opacity="0.15" />
        <circle cx={userLocation.x} cy={userLocation.y} r="15" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.1" opacity="0.12" />
        <circle cx={userLocation.x} cy={userLocation.y} r="5" fill="none" stroke="hsl(160,84%,39%)" strokeWidth="0.1" opacity="0.1" />

        {/* Sweep line */}
        <line
          x1={userLocation.x}
          y1={userLocation.y}
          x2={userLocation.x + 35 * Math.cos((scanAngle * Math.PI) / 180)}
          y2={userLocation.y + 35 * Math.sin((scanAngle * Math.PI) / 180)}
          stroke="hsl(160,84%,39%)"
          strokeWidth="0.3"
          opacity="0.5"
          filter="url(#glow)"
        />

        {/* Sweep trail */}
        <path
          d={`M ${userLocation.x},${userLocation.y} L ${userLocation.x + 35 * Math.cos((scanAngle * Math.PI) / 180)},${userLocation.y + 35 * Math.sin((scanAngle * Math.PI) / 180)} A 35 35 0 0 0 ${userLocation.x + 35 * Math.cos(((scanAngle - 30) * Math.PI) / 180)},${userLocation.y + 35 * Math.sin(((scanAngle - 30) * Math.PI) / 180)} Z`}
          fill="hsl(160,84%,39%)"
          opacity="0.05"
        />

        {/* Connection lines from user to nodes */}
        {nodes.map((node) => (
          <line
            key={`conn-${node.id}`}
            x1={userLocation.x}
            y1={userLocation.y}
            x2={node.x}
            y2={node.y}
            stroke={statusColor(node.status)}
            strokeWidth="0.15"
            opacity={node.status === "jammed" ? 0.4 : 0.15}
            strokeDasharray={node.status === "jammed" ? "1 1" : node.status === "offline" ? "0.5 1.5" : "none"}
          />
        ))}

        {/* Network nodes */}
        {nodes.map((node) => (
          <g key={node.id}>
            {/* Pulse ring for online nodes */}
            {node.status === "online" && (
              <circle
                cx={node.x}
                cy={node.y}
                r="1.8"
                fill="none"
                stroke="hsl(160,84%,39%)"
                strokeWidth="0.1"
                opacity="0.3"
              >
                <animate attributeName="r" from="1" to="3" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            {/* Jammed flicker */}
            {node.status === "jammed" && (
              <circle
                cx={node.x}
                cy={node.y}
                r="2.5"
                fill="hsl(0,84%,60%)"
                opacity="0.15"
              >
                <animate attributeName="opacity" values="0.15;0.3;0.1;0.25;0.15" dur="0.3s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              cx={node.x}
              cy={node.y}
              r="1"
              fill={statusColor(node.status)}
              opacity={node.status === "offline" ? 0.3 : 0.9}
              filter={node.status !== "offline" ? "url(#glow)" : undefined}
            />
          </g>
        ))}

        {/* User location - pulsing marker */}
        <circle cx={userLocation.x} cy={userLocation.y} r="2.5" fill="none" stroke="hsl(217,91%,60%)" strokeWidth="0.3" opacity="0.6">
          <animate attributeName="r" from="1.5" to="4" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.7" to="0" dur="1.5s" repeatCount="indefinite" />
        </circle>
        <circle cx={userLocation.x} cy={userLocation.y} r="1.2" fill="hsl(217,91%,60%)" filter="url(#glow)" />
        <circle cx={userLocation.x} cy={userLocation.y} r="0.5" fill="hsl(0,0%,100%)" />
      </svg>

      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-scan" />
      </div>

      {/* CRT scanline effect */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
      }} />

      {/* Noise overlay when jamming */}
      {isJamming && (
        <div className="absolute inset-0 pointer-events-none noise-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* HUD Header */}
      <div className="absolute top-3 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isJamming ? "bg-destructive animate-pulse" : "bg-primary"}`} />
            <h2 className="font-mono text-[11px] font-bold text-primary uppercase tracking-[0.2em]">
              SIGINT Radar
            </h2>
          </div>
          <span className={`font-mono text-[10px] px-2 py-0.5 rounded border ${
            isJamming
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-primary/30 bg-primary/5 text-primary"
          }`}>
            {isJamming ? "⚠ JAMMING ACTIVE" : "MONITORING"}
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-muted-foreground">
          <span>{time.toLocaleTimeString("en-US", { hour12: false })}</span>
          <span>LAT 40.7128°</span>
          <span>LON -74.0060°</span>
        </div>
      </div>

      {/* Stats bar */}
      <div className="absolute top-10 left-4 right-4 flex items-center gap-4 font-mono text-[10px] text-muted-foreground z-10">
        <span>NETWORKS: <span className="text-primary">{nodes.length}</span></span>
        <span>ONLINE: <span className="text-primary">{nodes.filter(n => n.status === "online").length}</span></span>
        {isJamming && <span>JAMMED: <span className="text-destructive">{nodes.filter(n => n.status === "jammed").length}</span></span>}
        <span>FREQ: <span className="text-secondary">{frequency}MHz</span></span>
      </div>

      {/* Hoverable node labels */}
      {nodes.map((node) => (
        <div
          key={`label-${node.id}`}
          className="absolute z-10 cursor-crosshair"
          style={{ left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)" }}
          onMouseEnter={() => setHoveredNode(node)}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <div className="w-6 h-6" />
          {/* Tiny label */}
          <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 font-mono text-[8px] whitespace-nowrap ${
            node.status === "jammed" ? "text-destructive/70" :
            node.status === "online" ? "text-primary/50" : "text-muted-foreground/30"
          }`}>
            {node.ssid}
          </div>
        </div>
      ))}

      {/* Detailed Tooltip */}
      {hoveredNode && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{ left: `${hoveredNode.x}%`, top: `${hoveredNode.y - 2}%`, transform: "translate(-50%, -100%)" }}
        >
          <div className="bg-[hsl(0,0%,3%)] border border-primary/30 rounded p-3 shadow-[0_0_20px_hsl(160,84%,39%,0.1)] min-w-[200px]">
            <div className="font-mono text-[10px] space-y-1">
              <div className="flex justify-between items-center border-b border-border pb-1 mb-1">
                <span className="text-primary font-bold">{typeIcon(hoveredNode.type)} {hoveredNode.ssid}</span>
                <span className={
                  hoveredNode.status === "online" ? "text-primary" :
                  hoveredNode.status === "jammed" ? "text-destructive" : "text-muted-foreground"
                }>{hoveredNode.status.toUpperCase()}</span>
              </div>
              <div className="text-muted-foreground">MAC: <span className="text-foreground">{hoveredNode.mac}</span></div>
              <div className="text-muted-foreground">CH: <span className="text-foreground">{hoveredNode.channel}</span> | ENC: <span className="text-foreground">{hoveredNode.encryption}</span></div>
              <div className="text-muted-foreground">RSSI: <span className={hoveredNode.signal > -50 ? "text-primary" : hoveredNode.signal > -70 ? "text-signal-amber" : "text-destructive"}>{hoveredNode.signal} dBm</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-4 flex items-center gap-4 font-mono text-[9px] text-muted-foreground z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" /> YOU
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" /> ONLINE
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-destructive" /> JAMMED
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground opacity-40" /> OFFLINE
        </span>
        <span className="ml-2">◆ Router ▲ AP ● Client ■ IoT</span>
      </div>

      {/* Bottom right coordinates */}
      <div className="absolute bottom-3 right-4 font-mono text-[9px] text-muted-foreground/50 z-10">
        GRID: 100x100 | RANGE: 200m
      </div>
    </div>
  );
}
