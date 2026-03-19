import { Radio, Wifi, WifiOff, Zap, Shield, Activity, Terminal } from "lucide-react";

interface ControlPanelProps {
  isJamming: boolean;
  onOpenTerminal: () => void;
  frequency: number;
  onFrequencyChange: (v: number) => void;
  amplitude: number;
  onAmplitudeChange: (v: number) => void;
  protocol: string;
  onProtocolChange: (p: string) => void;
  bandwidth: number;
  onBandwidthChange: (v: number) => void;
}

const protocols = ["TCP", "UDP", "ICMP", "ALL"];

export default function ControlPanel({
  isJamming, onOpenTerminal,
  frequency, onFrequencyChange,
  amplitude, onAmplitudeChange,
  protocol, onProtocolChange,
  bandwidth, onBandwidthChange,
}: ControlPanelProps) {
  return (
    <div className="w-72 bg-card border-r border-border flex flex-col p-4 gap-5 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <Shield className="w-5 h-5 text-primary" />
        <h2 className="font-mono text-sm font-semibold text-foreground tracking-wider uppercase">
          Jammer Controls
        </h2>
      </div>

      {/* Master Toggle */}
      <div className="bg-surface-elevated rounded p-4">
        <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 block">
          Master Jammer
        </label>
        <button
          onClick={onOpenTerminal}
          className={`w-full h-14 rounded flex items-center justify-center gap-3 font-mono font-bold text-sm uppercase tracking-widest transition-all duration-100 ${
            isJamming
              ? "bg-destructive text-destructive-foreground shadow-[0_0_20px_hsl(var(--signal-red)/0.4)]"
              : "bg-primary text-primary-foreground shadow-[0_0_20px_hsl(var(--signal-green)/0.3)]"
          }`}
        >
          <Terminal className="w-5 h-5" />
          {isJamming ? "JAMMING ACTIVE" : "LAUNCH JAMMER"}
        </button>
        <div className={`mt-2 text-center font-mono text-xs ${isJamming ? "text-destructive" : "text-primary"}`}>
          {isJamming ? "⚠ INTERFERENCE MODE" : "● CLICK TO OPEN TERMINAL"}
        </div>
      </div>

      {/* Frequency */}
      <SliderControl
        label="Frequency"
        value={frequency}
        onChange={onFrequencyChange}
        min={100}
        max={5800}
        unit="MHz"
        icon={<Radio className="w-4 h-4" />}
      />

      {/* Amplitude */}
      <SliderControl
        label="Amplitude"
        value={amplitude}
        onChange={onAmplitudeChange}
        min={0}
        max={100}
        unit="%"
        icon={<Zap className="w-4 h-4" />}
      />

      {/* Bandwidth */}
      <SliderControl
        label="Bandwidth"
        value={bandwidth}
        onChange={onBandwidthChange}
        min={1}
        max={160}
        unit="MHz"
        icon={<Activity className="w-4 h-4" />}
      />

      {/* Protocol Selection */}
      <div className="bg-surface-elevated rounded p-4">
        <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 block">
          Target Protocol
        </label>
        <div className="grid grid-cols-2 gap-2">
          {protocols.map((p) => (
            <button
              key={p}
              onClick={() => onProtocolChange(p)}
              className={`h-9 rounded font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-100 ${
                protocol === p
                  ? "bg-secondary text-secondary-foreground shadow-[0_0_10px_hsl(var(--signal-blue)/0.3)]"
                  : "bg-background text-muted-foreground hover:text-foreground border border-border"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="mt-auto pt-4 border-t border-border">
        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
          <span>SYS STATUS</span>
          <span className={isJamming ? "text-destructive" : "text-primary"}>
            {isJamming ? "ACTIVE" : "IDLE"}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground mt-1">
          <span>UPTIME</span>
          <span className="text-foreground">04:32:17</span>
        </div>
      </div>
    </div>
  );
}

function SliderControl({
  label, value, onChange, min, max, unit, icon,
}: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; unit: string; icon: React.ReactNode;
}) {
  return (
    <div className="bg-surface-elevated rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground uppercase tracking-wider">
          {icon}
          {label}
        </div>
        <span className="font-mono text-sm text-foreground font-semibold">
          {value} <span className="text-muted-foreground text-xs">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-sm appearance-none cursor-pointer bg-background
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-sm [&::-webkit-slider-thumb]:bg-secondary [&::-webkit-slider-thumb]:shadow-[0_0_6px_hsl(var(--signal-blue)/0.5)]
          [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-sm
          [&::-moz-range-thumb]:bg-secondary [&::-moz-range-thumb]:border-0"
      />
      <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
