import { useState } from "react";
import ControlPanel from "@/components/ControlPanel";
import SignalGrid from "@/components/SignalGrid";
import TelemetryPanel from "@/components/TelemetryPanel";
import JammerTerminal from "@/components/JammerTerminal";

export default function Index() {
  const [isJamming, setIsJamming] = useState(false);
  const [frequency, setFrequency] = useState(2400);
  const [amplitude, setAmplitude] = useState(50);
  const [protocol, setProtocol] = useState("ALL");
  const [bandwidth, setBandwidth] = useState(20);

  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalMinimized, setTerminalMinimized] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <ControlPanel
        isJamming={isJamming}
        onOpenTerminal={() => { setTerminalOpen(true); setTerminalMinimized(false); }}
        frequency={frequency}
        onFrequencyChange={setFrequency}
        amplitude={amplitude}
        onAmplitudeChange={setAmplitude}
        protocol={protocol}
        onProtocolChange={setProtocol}
        bandwidth={bandwidth}
        onBandwidthChange={setBandwidth}
      />
      <SignalGrid
        isJamming={isJamming}
        frequency={frequency}
        amplitude={amplitude}
      />
      <TelemetryPanel
        isJamming={isJamming}
        protocol={protocol}
        frequency={frequency}
      />
      <JammerTerminal
        isOpen={terminalOpen}
        isMinimized={terminalMinimized}
        onMinimize={() => setTerminalMinimized(true)}
        onClose={() => { setTerminalOpen(false); setTerminalMinimized(false); }}
        onRestore={() => setTerminalMinimized(false)}
        frequency={frequency}
        amplitude={amplitude}
        protocol={protocol}
        bandwidth={bandwidth}
        onJammingStart={() => setIsJamming(true)}
        onJammingComplete={() => {}}
      />
    </div>
  );
}
