/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShieldAlert, Cpu, Database, Eye, Terminal, HelpCircle } from "lucide-react";
import SOCDashboard from "./components/SOCDashboard";
import ActiveScreenGuard from "./components/ActiveScreenGuard";
import { CompiledVibeScript, SecurityLogEntry } from "./types";
import { synth } from "./utils/audioSynth";

export default function App() {
  const [isGuardActive, setIsGuardActive] = useState<boolean>(false);
  const [activeScript, setActiveScript] = useState<CompiledVibeScript | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("mail-delivery");
  const [useRealCamera, setUseRealCamera] = useState<boolean>(false);
  const [historicalLogs, setHistoricalLogs] = useState<SecurityLogEntry[]>([]);
  const [currentUtcClock, setCurrentUtcClock] = useState<string>("");

  // Sync realistic clock ticker matching current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Outputs standard UTC format like "2026-06-07 21:16:55 UTC"
      const datePart = now.toISOString().substring(0, 10);
      const timePart = now.toTimeString().substring(0, 8);
      setCurrentUtcClock(`${datePart} ${timePart} UTC`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleActivateGuard = (scenarioId: string, realCam: boolean) => {
    setSelectedScenarioId(scenarioId);
    setUseRealCamera(realCam);
    setIsGuardActive(true);
    
    // Add activation log
    const activationLog: SecurityLogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      level: "SUCCESS",
      message: `SANDBOX EXECUTION: Workstation Guard activated for ${scenarioId.toUpperCase()}.`
    };
    setHistoricalLogs((prev) => [activationLog, ...prev]);
  };

  const handleDeactivateGuard = () => {
    setIsGuardActive(false);
    
    // Add deactivation log
    const deactivationLog: SecurityLogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      level: "SUCCESS",
      message: "SANDBOX DISARMED: Workstation Guard disarmed. Terminal status: SAFE."
    };
    setHistoricalLogs((prev) => [deactivationLog, ...prev]);
  };

  const handleScriptLoaded = (script: CompiledVibeScript) => {
    setActiveScript(script);
  };

  const handleAddSimulationLog = (logEntry: SecurityLogEntry) => {
    setHistoricalLogs((prev) => [logEntry, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-gray-100 flex flex-col font-sans select-none antialiased">
      {/* Background cyber grid style */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.02]" 
        style={{
          backgroundImage: "radial-gradient(ellipse at center, rgba(59,130,246,0.3) 0%, transparent 70%), linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "20px 20px, 40px 40px, 40px 40px"
        }}
      />

      {isGuardActive ? (
        /* Full screen Lockscreen Simulator mode */
        <ActiveScreenGuard
          scenarioId={selectedScenarioId}
          useRealCamera={useRealCamera}
          activeScript={activeScript}
          onDeactivate={handleDeactivateGuard}
          onSimulationLog={handleAddSimulationLog}
        />
      ) : (
        /* Primary SOC Dashboard / Vibe Code Builder mode */
        <>
          {/* Master Site Header */}
          <header className="bg-[#0b101c]/90 border-b border-blue-900/30 backdrop-blur-sm relative z-10">
            <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md shadow-blue-500/20">
                  <Cpu className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h1 className="text-md font-mono font-bold text-gray-100 uppercase tracking-tight flex items-center gap-2">
                    <span>The Screen Off Alert</span>
                    <span className="text-[10px] text-blue-500 bg-blue-950 px-2 py-0.5 rounded-full font-mono border border-blue-900/40">
                      v4.2.0-beta
                    </span>
                  </h1>
                  <span className="text-[9px] text-gray-500 tracking-wider uppercase block font-mono">
                    CYBERSECURITY VIBE-CODE ACADEMY & SIMULATOR
                  </span>
                </div>
              </div>

              {/* Status Header Ticker */}
              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="text-right hidden md:block">
                  <div className="text-[9px] text-gray-500">SECURE CONCIERGE PULSE</div>
                  <span className="text-gray-300 font-mono tracking-tight">{currentUtcClock}</span>
                </div>
                <div className="h-8 w-[1px] bg-slate-800 hidden md:block" />
                <div className="bg-emerald-950/40 border border-emerald-900/50 rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
                    OPERATIONAL_SANDBOX: NORMAL
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* Primary View Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8 relative z-10 space-y-6">
            
            {/* Introductory instructions prompt block */}
            <section className="bg-slate-900/25 border border-slate-900 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-gray-400 font-sans leading-relaxed">
              <div className="flex items-start gap-2 max-w-3xl">
                <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong>How to use or learn Vibe Coding?</strong> Select a scenario target below. You can immediately launch the workstation terminal guard simulator (which activates the locked keyboard & camera monitoring frame simulation). Or write custom AI defense loop scripts under <strong>Vibe Code Academy</strong> to secure your lockups prior to stepping out!
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-500 cursor-help shrink-0" title="Vibe Coding compiles your natural language guidelines into security automation loops.">
                <HelpCircle className="w-4.5 h-4.5" />
                <span className="font-mono text-[10px]">What is Vibe-Coding?</span>
              </div>
            </section>

            {/* Central operations deck */}
            <SOCDashboard
              onActivateGuard={handleActivateGuard}
              activeScript={activeScript}
              onScriptLoaded={handleScriptLoaded}
              historicalLogs={historicalLogs}
            />

          </main>

          {/* Footer Branding credits */}
          <footer className="bg-[#040811] border-t border-blue-900/10 mt-auto py-5 relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-600 font-mono gap-3">
              <div>
                <span>© {new Date().getFullYear()} THE SCREEN OFF ALERT INC. ALL SECURITIES RESERVED.</span>
              </div>
              <div className="flex items-center gap-2">
                <span>COMPILED SECURE SANDBOX ENCLAVE</span>
                <span>•</span>
                <span className="text-blue-500">ONLINE v4.2S</span>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
