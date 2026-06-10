/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Shield, ShieldAlert, Keyboard, UserX, Footprints, Flame, AlertCircle, Unlock, Fingerprint } from "lucide-react";
import { SecurityLogEntry, CompiledVibeScript } from "../types";
import { synth } from "../utils/audioSynth";

interface ActiveScreenGuardProps {
  scenarioId: string;
  useRealCamera: boolean;
  activeScript: CompiledVibeScript | null;
  onDeactivate: () => void;
  onSimulationLog: (log: SecurityLogEntry) => void;
}

export default function ActiveScreenGuard({
  scenarioId,
  useRealCamera,
  activeScript,
  onDeactivate,
  onSimulationLog,
}: ActiveScreenGuardProps) {
  const [elapsed, setElapsed] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [isAlertState, setIsAlertState] = useState<boolean>(false);
  const [alertReason, setAlertReason] = useState<string>("");
  const [logEntries, setLogEntries] = useState<SecurityLogEntry[]>([]);
  const [disarmHold, setDisarmHold] = useState<number>(0); // 0 to 100 for biometric holding progress
  const disarmInterval = useRef<number | null>(null);

  // Load baseline logs based on the compiled script or standard defaults
  useEffect(() => {
    synth.playLockArmed();
    const initialLogs: SecurityLogEntry[] = [
      {
        timestamp: new Date().toLocaleTimeString(),
        level: "SUCCESS",
        message: `SYSTEM GUARD ARMED: Using [${activeScript?.scriptName || "Core Terminal Lock"}]`
      },
      {
        timestamp: new Date().toLocaleTimeString(),
        level: "INFO",
        message: `SCENARIO PROTOCOL: ${scenarioId.toUpperCase()} armed. Standby monitoring enabled.`
      },
      {
        timestamp: new Date().toLocaleTimeString(),
        level: "INFO",
        message: "SYSTEM_SHIELD: Listening for unauthorized keystroke/movement vectors."
      }
    ];

    if (activeScript?.incidentSimulationLogs) {
      activeScript.incidentSimulationLogs.forEach((logLine) => {
        // Strip timestamps if already exists
        const message = logLine.replace(/^\[.*?\]\s*/, "");
        initialLogs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: "INFO",
          message
        });
      });
    }

    setLogEntries(initialLogs);
  }, [activeScript, scenarioId]);

  // Security runtime countdown clock
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard Tampering Hook - any keypress inside guard triggers alarm
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent standard terminal bypass
      if (e.key === "Escape" || e.key === "F12" || e.key === "F11") {
        e.preventDefault();
      }

      addLogEntry("ALERT", `KEY TAMPER DETECTED: Unknown input character [${e.key}]`);
      triggerAlert(`Unauthorized key stroke '${e.key}' while agent was stepped away.`);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Adds formatted log to our sandbox scroll
  const addLogEntry = (level: "INFO" | "WARN" | "ALERT" | "SUCCESS", message: string) => {
    const timeStr = new Date().toLocaleTimeString();
    const newLog: SecurityLogEntry = { timestamp: timeStr, level, message };
    setLogEntries((prev) => [newLog, ...prev]);
    onSimulationLog(newLog);
  };

  // Triggers alert siren & flashes grid
  const triggerAlert = (reason: string) => {
    synth.playBreach();
    synth.playAlertSiren(3);
    setIsAlertState(true);
    setAlertReason(reason);
  };

  // Custom simulation triggers inside active lockdown to test Vibe Code rules
  const handleSimulateIntrusion = (type: "TAILGATER" | "ABSENCE_TIMEOVER" | "KEYBOARD_TAMPER" | "CAT_ATTACK") => {
    synth.playClick();
    
    switch (type) {
      case "TAILGATER":
        addLogEntry("WARN", "RADAR SENSOR: Height profile approaching bounds. Target is close.");
        setTimeout(() => {
          addLogEntry("ALERT", "TAILGATER VIOLATION: Subject doesn't possess matching badge RFID.");
          triggerAlert("A tailgater was detected within workstation boundaries while you stepped away!");
        }, 1200);
        break;

      case "ABSENCE_TIMEOVER":
        addLogEntry("WARN", "COGNITIVE WEBCAM FRAME: Face presence not found.");
        setTimeout(() => {
          addLogEntry("ALERT", "MAX_IDLE PROTOCOL: Workstation locks down due to excessive user absence.");
          triggerAlert("Excessive stepping away timeout breached! Automatic locking protocol active.");
        }, 1000);
        break;

      case "CAT_ATTACK":
        addLogEntry("WARN", "ACCELEROMETER SCAN: Rapid chaotic micro-inputs identified.");
        setTimeout(() => {
          addLogEntry("ALERT", "CAT INTRUSION WARDEN: Feline paw pattern crawling on home-row keys!");
          triggerAlert("Simulated Cat Intrusion! The furry intruder pressed 'asdasdddsa' multiple times.");
        }, 1400);
        break;

      case "KEYBOARD_TAMPER":
        addLogEntry("ALERT", "KEYBOARD INTRUDER: Sudden rapid key events [Enter] [Space] [Backspace] found.");
        triggerAlert("Someone physically touched the keyboard trying to wake your workstation screen off state!");
        break;
    }
  };

  // Safe reset log sweep
  const handleClearAlert = () => {
    synth.playClick();
    setIsAlertState(false);
    setAlertReason("");
    addLogEntry("SUCCESS", "Threat cleared. Re-establishing secure guarding system.");
  };

  // Biometric holder sequence to disarm lockdown
  const startDisarming = () => {
    synth.playClick();
    if (disarmInterval.current) clearInterval(disarmInterval.current);
    disarmInterval.current = window.setInterval(() => {
      setDisarmHold((prev) => {
        if (prev >= 100) {
          clearInterval(disarmInterval.current!);
          disarmSuccess();
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const stopDisarming = () => {
    if (disarmInterval.current) {
      clearInterval(disarmInterval.current);
    }
    setDisarmHold((prev) => {
      if (prev < 100 && prev > 0) {
        return 0; // reset
      }
      return prev;
    });
  };

  const disarmSuccess = () => {
    synth.playSuccess();
    addLogEntry("SUCCESS", "Biometric scanner validated employee signature. Unlocking terminal.");
    setDisarmHold(0);
    setTimeout(() => {
      onDeactivate();
    }, 500);
  };

  // Elapsed formatter
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${rs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      id="active-lockdown-container"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#03060c] text-white select-none transition-all duration-500 font-mono ${
        isAlertState ? "ring-8 ring-red-600/60 ring-inset" : "ring-8 ring-green-600/20 ring-inset"
      }`}
    >
      {/* Red Alert Grid Flasher */}
      {isAlertState && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.22)_0%,rgba(0,0,0,0)_80%)] animate-pulse pointer-events-none" />
      )}

      {/* Futuristic Background Scan lasers */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-sky-500/30 blur-sm pointer-events-none animate-[bounce_6s_infinite]" />

      {/* Operational Header */}
      <header className="p-4 bg-[#070b13] border-b border-blue-900/40 flex justify-between items-center bg-[radial-gradient(ellipse_at_top,rgba(30,58,138,0.2)_0%,rgba(0,0,0,0)_70%)] relative">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <Shield className={`w-6 h-6 ${isAlertState ? "text-red-500 animate-spin" : "text-emerald-500"}`} />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 tracking-widest block uppercase font-bold">
              Secure Term Guard Matrix
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-gray-100">
                {activeScript?.scriptName || "Default_Terminal_Lock.js"}
              </h1>
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                isAlertState ? "bg-red-950 text-red-400 border border-red-900" : "bg-emerald-950 text-emerald-400 border border-emerald-900"
              }`}>
                {isAlertState ? "CRITICAL BREACH" : "ENHANCED ARMED"}
              </span>
            </div>
          </div>
        </div>

        {/* Target scenario indicator */}
        <div className="text-right">
          <span className="text-[9px] text-slate-500 uppercase block tracking-wider font-bold">
            Guarded Idle Scenario
          </span>
          <span className="text-xs text-blue-400 bg-slate-900/60 px-2.5 py-1 border border-slate-800 rounded">
            {scenarioId.toUpperCase()} PROTECT
          </span>
        </div>
      </header>

      {/* Main Guard Layout Arena */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Side: Big Telemetry, Simulation triggers & Cyber Alert Banner */}
        <div className="md:col-span-7 p-6 overflow-y-auto flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 tracking-wider">ELAPSED GUARD TIME</span>
              <span className="text-xs text-emerald-500 animate-pulse font-bold">● VIGILANCE CYCLE</span>
            </div>

            {/* Giant Terminal Watch Code */}
            <div className="bg-[#070b13] border border-blue-9a00/30 rounded-xl p-6 text-center shadow-lg relative overflow-hidden">
              <div className="absolute top-2 left-2 text-[9px] text-slate-600 font-mono">CLOCK_PULSE_GEN_7</div>
              <div className="text-5xl font-mono tracking-widest font-extrabold text-blue-400 font-sans my-4 select-none drop-shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                {formatTime(elapsed)}
              </div>
              <p className="text-[10px] text-gray-500 leading-none">
                LOCK_GRID STABILITY RATING: <span className="text-emerald-400">99.8% READY</span>
              </p>
            </div>

            {/* Simulated intrusion threat control panel */}
            <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-xl">
              <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest block mb-2">
                ⚠️ TESTING SUITE: TRIGGER THREAT SIMULATION
              </h3>
              <p className="text-[11px] text-gray-500 mb-3 leading-relaxed">
                Learn how your Vibe script reacts! Click on a security threat trigger to test your script's defense loops in real-time.
              </p>

              <div id="simulation-triggers" className="grid grid-cols-2 gap-2">
                <button
                  id="trigger-sim-tailgater"
                  onClick={() => handleSimulateIntrusion("TAILGATER")}
                  className="bg-[#0b101d] hover:bg-slate-850 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700 text-left text-xs transition active:scale-95 text-gray-300 flex items-center gap-2 font-mono"
                >
                  <Footprints className="w-4 h-4 text-amber-500" />
                  <span>Tailgater Stranger</span>
                </button>

                <button
                  id="trigger-sim-keys"
                  onClick={() => handleSimulateIntrusion("KEYBOARD_TAMPER")}
                  className="bg-[#0b101d] hover:bg-slate-850 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700 text-left text-xs transition active:scale-95 text-gray-300 flex items-center gap-2 font-mono"
                >
                  <Keyboard className="w-4 h-4 text-emerald-500" />
                  <span>Workstation Tamper</span>
                </button>

                <button
                  id="trigger-sim-absence"
                  onClick={() => handleSimulateIntrusion("ABSENCE_TIMEOVER")}
                  className="bg-[#0b101d] hover:bg-slate-850 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700 text-left text-xs transition active:scale-95 text-gray-300 flex items-center gap-2 font-mono"
                >
                  <UserX className="w-4 h-4 text-red-500" />
                  <span>Stepped-Away Max Time</span>
                </button>

                <button
                  id="trigger-sim-cat"
                  onClick={() => handleSimulateIntrusion("CAT_ATTACK")}
                  className="bg-[#0b101d] hover:bg-slate-850 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700 text-left text-xs transition active:scale-95 text-gray-300 flex items-center gap-2 font-mono"
                >
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Cheeky Cat walking</span>
                </button>
              </div>
            </div>
          </div>

          {/* Prompt specific alerts overlay logic */}
          {isAlertState && (
            <div className="bg-red-950/60 border border-red-800/80 rounded-xl p-4 flex gap-3 text-red-300 items-start shadow-xl animate-[pulse_2s_infinite]">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-400">
                  CRITICAL BREACH WARNING
                </h4>
                <p className="text-xs font-sans text-red-200 mt-1 mb-3">
                  {alertReason}
                </p>
                <button
                  id="clear-alarm-btn"
                  onClick={handleClearAlert}
                  className="bg-red-900/80 hover:bg-red-800 text-white text-[10px] uppercase font-mono px-3 py-1.5 rounded-md border border-red-700 font-bold transition hover:shadow cursor-pointer"
                >
                  Silence Alert Signal & Recenter Sentinel
                </button>
              </div>
            </div>
          )}

          {/* User education alert summary card */}
          <div className="bg-[#0c1223] rounded-xl p-4 border border-blue-900/30 relative">
            <h4 className="text-[10px] text-blue-400 uppercase font-bold tracking-widest mb-1.5">
              🎓 SECURITY LEARNING SUMMARY
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
              Employees stepping away for small tasks like mail collection or food is a prime vector for <strong>Office Tailgaters</strong>. Leaving screens unlocked allows simple device hijacking. By testing with this sentinel guard, you practice correct active locks and guard parameters.
            </p>
          </div>
        </div>

        {/* Right Side: Log Sandbox Trace Stream */}
        <div className="md:col-span-5 bg-[#040810] border-l border-blue-900/30 p-4 flex flex-col justify-between overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden h-full">
            <div className="flex items-center justify-between pb-2 border-b border-slate-900">
              <span className="text-[10px] text-slate-500 tracking-wider">SANDBOX TRACE LOGS</span>
              <span className="text-[10px] text-slate-500 font-mono">SEC_STREAM_ID</span>
            </div>

            <div className="flex-1 overflow-y-auto mt-2 space-y-2 pr-1 font-mono text-[10px] h-72">
              {logEntries.map((log, index) => (
                <div key={index} className="border-b border-slate-900 pb-1.5 last:border-0">
                  <div className="flex items-center justify-between gap-1 text-[9px]">
                    <span className="text-slate-600">{log.timestamp}</span>
                    <span
                      className={`font-bold ${
                        log.level === "SUCCESS"
                          ? "text-emerald-400"
                          : log.level === "ALERT"
                          ? "text-red-400"
                          : log.level === "WARN"
                          ? "text-amber-400"
                          : "text-blue-400"
                      }`}
                    >
                      [{log.level}]
                    </span>
                  </div>
                  <p className="text-gray-300 mt-0.5 leading-relaxed font-mono whitespace-pre-wrap">
                    {log.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Disarm mechanism - long press fingerprint hold */}
          <div className="pt-4 border-t border-slate-900 bg-slate-950/40 p-3 rounded-lg">
            <div className="text-center mb-2">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">
                HOLD Fingerprint Scanner TO DISARM SHIELD
              </span>
              <p className="text-[9px] text-gray-500 mb-1">
                Simulated secure biometric exit pattern to unlock your workstation screen guard safely.
              </p>
            </div>

            {/* Fingerprint Hold Widget */}
            <div className="flex items-center justify-center gap-4">
              <div className="relative">
                {/* SVG Ring Progress code */}
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    className="stroke-[#09152b]"
                    strokeWidth="4"
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    className="stroke-emerald-500 transition-all duration-75"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={175.9}
                    strokeDashoffset={175.9 - (175.9 * disarmHold) / 100}
                  />
                </svg>

                {/* Actual Biometric Button */}
                <button
                  id="biometric-exit-hold"
                  onMouseDown={startDisarming}
                  onMouseUp={stopDisarming}
                  onMouseLeave={stopDisarming}
                  onTouchStart={startDisarming}
                  onTouchEnd={stopDisarming}
                  className="absolute inset-2 bg-slate-900 hover:bg-slate-800 rounded-full border border-blue-900/30 flex items-center justify-center transition cursor-pointer select-none active:scale-95"
                >
                  <Fingerprint className={`w-7 h-7 ${disarmHold > 0 ? "text-emerald-400 animate-pulse animate-duration-300" : "text-blue-500"}`} />
                </button>
              </div>

              <div className="flex-1 text-left">
                <div className="text-xs font-mono font-bold text-gray-200">
                  {disarmHold > 0 ? `DECRYPTING SECURITY KEY... ${disarmHold}%` : "BIOMETRIC WAKELOCK IDLE"}
                </div>
                <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden mt-1 border border-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-100"
                    style={{ width: `${disarmHold}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Branding tag */}
      <footer className="p-2.5 bg-slate-950 border-t border-blue-900/20 text-center flex justify-between px-6 text-[9px] text-gray-500 leading-none">
        <span>CYBER PROTOCOL SEC_WARDEN_v4.2</span>
        <span>CRAFTED LOCAL WORKSTATION SECURE ENCLAVE</span>
      </footer>
    </div>
  );
}
