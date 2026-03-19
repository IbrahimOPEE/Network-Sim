import { useEffect, useRef, useState } from "react";
import { Minus, X, Square, Terminal } from "lucide-react";

interface JammerTerminalProps {
  isOpen: boolean;
  isMinimized: boolean;
  onMinimize: () => void;
  onClose: () => void;
  onRestore: () => void;
  frequency: number;
  amplitude: number;
  protocol: string;
  bandwidth: number;
  onJammingComplete: () => void;
  onJammingStart: () => void;
}

const TOTAL_DURATION = 60; // seconds

const fakeCommands: ((ctx: { freq: number; amp: number; proto: string; bw: number }) => string)[] = [
  () => `C:\\NetJam> initializing kernel module...`,
  () => `[OK] Loading rf_driver.sys v4.2.1`,
  () => `[OK] Allocating DMA buffer (256MB)`,
  (c) => `C:\\NetJam> set frequency --band ${c.freq}MHz`,
  (c) => `[RF] Tuning to ${c.freq}MHz... locked`,
  (c) => `C:\\NetJam> set amplitude --power ${c.amp}%`,
  (c) => `[RF] Output power set to ${c.amp}% (+${(c.amp * 0.3).toFixed(1)}dBm)`,
  (c) => `C:\\NetJam> set bandwidth --width ${c.bw}MHz`,
  (c) => `[RF] Bandwidth configured: ${c.bw}MHz spread`,
  (c) => `C:\\NetJam> target --protocol ${c.proto}`,
  (c) => `[NET] Protocol filter: ${c.proto} packets targeted`,
  () => `C:\\NetJam> scan --enumerate-targets`,
  () => `[SCAN] Enumerating network nodes...`,
  () => `  [+] 192.168.1.1   - Gateway    (ACTIVE)`,
  () => `  [+] 192.168.1.14  - Workstation (ACTIVE)`,
  () => `  [+] 192.168.1.23  - IoT Device  (ACTIVE)`,
  () => `  [+] 192.168.1.47  - Server      (ACTIVE)`,
  () => `  [+] 192.168.1.102 - AP          (ACTIVE)`,
  () => `  [+] 10.0.0.${Math.floor(Math.random() * 255)}    - Switch      (ACTIVE)`,
  () => `  [+] 10.0.0.${Math.floor(Math.random() * 255)}    - Client      (ACTIVE)`,
  () => `[SCAN] Found 24 active nodes on subnet`,
  () => ``,
  () => `C:\\NetJam> jam --start --mode aggressive`,
  () => `[!] WARNING: Initiating signal interference`,
  () => `[JAM] Generating noise pattern: AWGN + Pulse`,
  () => `[JAM] Transmitting interference signal...`,
  () => `[JAM] ████████░░░░░░░░░░░░ 40% - Disrupting channels`,
  () => `[NET] Packet loss detected on target nodes: 34%`,
  () => `[JAM] Increasing deauth frame injection rate`,
  () => `[NET] ARP table poisoning in progress...`,
  () => `[JAM] ████████████░░░░░░░░ 60% - Escalating`,
  () => `[NET] DNS spoofing enabled for subnet 192.168.1.0/24`,
  () => `[NET] Intercepted 847 packets (${Math.floor(Math.random() * 500) + 200} TCP, ${Math.floor(Math.random() * 300) + 100} UDP)`,
  () => `[JAM] Beacon flood: 2400 frames/sec`,
  () => `[NET] Target node 192.168.1.47 - CONNECTION LOST`,
  () => `[NET] Target node 192.168.1.23 - CONNECTION LOST`,
  () => `[JAM] ████████████████░░░░ 80% - Maximum disruption`,
  () => `[RF] Harmonic interference detected on adjacent channels`,
  () => `[NET] Packet loss: 78% | Latency: ${Math.floor(Math.random() * 2000) + 500}ms`,
  () => `[JAM] Channel hopping enabled (${Math.floor(Math.random() * 12) + 1} channels)`,
  () => `[NET] MITM relay active - capturing handshakes`,
  () => `[NET] WPA2 deauth: ${Math.floor(Math.random() * 50) + 10} clients disconnected`,
  () => `[JAM] ████████████████████ 100% - FULL DISRUPTION`,
  () => ``,
  () => `[OK] Jamming sequence complete.`,
  () => `[SYS] All ${Math.floor(Math.random() * 20) + 5} targeted nodes disrupted.`,
  () => `[SYS] Signal interference active. Type 'jam --stop' to cease.`,
  () => `C:\\NetJam> _`,
];

export default function JammerTerminal({
  isOpen, isMinimized, onMinimize, onClose, onRestore,
  frequency, amplitude, protocol, bandwidth,
  onJammingComplete, onJammingStart,
}: JammerTerminalProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const startJamming = () => {
    setLines([]);
    setIsRunning(true);
    setProgress(0);
    onJammingStart();

    const ctx = { freq: frequency, amp: amplitude, proto: protocol, bw: bandwidth };
    const allLines = fakeCommands.map((fn) => fn(ctx));
    const delayPerLine = (TOTAL_DURATION * 1000) / allLines.length;
    let index = 0;

    intervalRef.current = setInterval(() => {
      if (index < allLines.length) {
        setLines((prev) => [...prev, allLines[index]]);
        setProgress(((index + 1) / allLines.length) * 100);
        index++;
      } else {
        clearInterval(intervalRef.current);
        setIsRunning(false);
        setProgress(100);
        onJammingComplete();
      }
    }, delayPerLine);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (!isOpen) return null;

  // Minimized taskbar button
  if (isMinimized) {
    return (
      <button
        onClick={onRestore}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-terminal-header border border-border rounded px-4 py-2 font-mono text-xs text-foreground hover:bg-surface-elevated transition-colors shadow-xl"
      >
        <Terminal className="w-4 h-4 text-primary" />
        <span>NetJam Terminal</span>
        {isRunning && (
          <span className="text-destructive animate-pulse">● RUNNING</span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm">
      <div className="w-[750px] max-h-[520px] flex flex-col rounded border border-border shadow-2xl shadow-black/50 overflow-hidden">
        {/* Title bar */}
        <div className="flex items-center justify-between bg-terminal-header px-3 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-primary" />
            <span className="font-mono text-xs text-foreground">C:\NetJam\jammer.exe</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onMinimize} className="p-1 hover:bg-surface-elevated rounded transition-colors">
              <Minus className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button className="p-1 hover:bg-surface-elevated rounded transition-colors">
              <Square className="w-3 h-3 text-muted-foreground" />
            </button>
            <button onClick={onClose} className="p-1 hover:bg-destructive/20 rounded transition-colors">
              <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
            </button>
          </div>
        </div>

        {/* Terminal body */}
        <div ref={scrollRef} className="flex-1 bg-terminal-bg p-4 overflow-y-auto min-h-[350px] max-h-[420px]">
          {/* Initial prompt */}
          {lines.length === 0 && !isRunning && (
            <div className="font-mono text-sm space-y-1">
              <p className="text-muted-foreground">NetJam Signal Interference System v4.2.1</p>
              <p className="text-muted-foreground">(c) 2026 NetJam Corp. All rights reserved.</p>
              <p className="text-muted-foreground mt-2">Type 'start' or click below to begin jamming sequence.</p>
              <p className="text-muted-foreground">Estimated duration: {TOTAL_DURATION}s</p>
              <p className="text-foreground mt-4">C:\NetJam&gt; <span className="animate-pulse">_</span></p>
            </div>
          )}

          {/* Running lines */}
          {lines.map((line, i) => (
            <p key={i} className={`font-mono text-xs leading-relaxed ${
              line.startsWith("[!]") || line.startsWith("[JAM]") ? "text-destructive" :
              line.startsWith("[OK]") ? "text-primary" :
              line.startsWith("[NET]") ? "text-signal-amber" :
              line.startsWith("[RF]") ? "text-secondary" :
              line.startsWith("[SCAN]") ? "text-signal-blue" :
              line.startsWith("  [+]") ? "text-primary/80" :
              "text-foreground"
            }`}>
              {line || "\u00A0"}
            </p>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="bg-terminal-header border-t border-border px-4 py-2 flex items-center justify-between">
          {!isRunning && progress < 100 && (
            <button
              onClick={startJamming}
              className="px-4 py-1.5 bg-destructive text-destructive-foreground font-mono text-xs font-bold uppercase tracking-wider rounded hover:shadow-[0_0_15px_hsl(var(--signal-red)/0.4)] transition-all"
            >
              ▶ START JAMMING
            </button>
          )}
          {isRunning && (
            <div className="flex items-center gap-3 flex-1">
              <span className="text-destructive font-mono text-xs animate-pulse">● EXECUTING</span>
              <div className="flex-1 h-1.5 bg-background rounded overflow-hidden">
                <div
                  className="h-full bg-destructive transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-xs text-muted-foreground">{progress.toFixed(0)}%</span>
            </div>
          )}
          {!isRunning && progress >= 100 && (
            <div className="flex items-center gap-3">
              <span className="text-primary font-mono text-xs">✓ COMPLETE</span>
              <button
                onClick={onClose}
                className="px-3 py-1 bg-surface-elevated font-mono text-xs text-foreground rounded border border-border hover:bg-muted transition-colors"
              >
                CLOSE
              </button>
            </div>
          )}
          <span className="font-mono text-[10px] text-muted-foreground ml-auto">
            {lines.length} lines | {TOTAL_DURATION}s sequence
          </span>
        </div>
      </div>
    </div>
  );
}
