/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shield, Radio, Key, Volume2, ShieldAlert, Sparkles, LogOut, CheckCircle, Database, LayoutGrid } from "lucide-react";
import { SecurityScenario, CompiledVibeScript, SecurityLogEntry } from "../types";
import CameraStream from "./CameraStream";
import VibeIDE from "./VibeIDE";
import { synth } from "../utils/audioSynth";

// Default Scenarios Config
const SCENARIOS: SecurityScenario[] = [
  {
    id: "mail-delivery",
    name: "Mail Carrier Delivery",
    description: "Brief absence constraints (2-3 mins). Fast optical proximity detection, immediate keylock triggers to stop any tailgater mail room intrusions.",
    recommendedLocktimeSeconds: 120,
    threatLevel: "LOW",
    iconName: "Mail",
    defaultPrompt: "Monitor face proximity index. If I disappear for longer than 4 seconds, activate visual lockdown grid immediately and output '[SYS_GUARD] LOCK CONSTRAINTS VIOLATED' to logs."
  },
  {
    id: "meal-prep",
    name: "Meal Preparation Guard",
    description: "Medium absence constraints (15 mins). Medium visual threshold. Sound synthesized siren alarm on keyboard triggers, and log alert incidents.",
    recommendedLocktimeSeconds: 900,
    threatLevel: "MEDIUM",
    iconName: "ChefHat",
    defaultPrompt: "If anyone presses key combinations while I'm away (like Spacebar or Enter), synthesize a rapid sweeping siren at 880Hz frequency, flash blood-red strobe warning panel, and trigger full lockdown mode."
  },
  {
    id: "exercise-walk",
    name: "Exercise Watchdog",
    description: "Extended absence constraints (30-45 mins). Persistent computer vision lockdown grid, silent background log dumps with intruder trace.",
    recommendedLocktimeSeconds: 1800,
    threatLevel: "HIGH",
    iconName: "Dumbbell",
    defaultPrompt: "Initialize a heartbeat cycle checking workstation presence. If unknown subjects trigger movement, send a mock security ping to standard syslog with intrusion vector coordinates. Keep sound output silent."
  }
];

interface SOCDashboardProps {
  onActivateGuard: (scenarioId: string, useRealCamera: boolean) => void;
  activeScript: CompiledVibeScript | null;
  onScriptLoaded: (script: CompiledVibeScript) => void;
  historicalLogs: SecurityLogEntry[];
}

export default function SOCDashboard({
  onActivateGuard,
  activeScript,
  onScriptLoaded,
  historicalLogs,
}: SOCDashboardProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("mail-delivery");
  const [useRealCamera, setUseRealCamera] = useState<boolean>(false);
  const [volumeActive, setVolumeActive] = useState<boolean>(true);

  const selectedScenario = SCENARIOS.find((s) => s.id === selectedScenarioId) || SCENARIOS[0];

  const handleActivateClick = () => {
    synth.playLockArmed();
    onActivateGuard(selectedScenarioId, useRealCamera);
  };

  const handleScenarioChange = (id: string) => {
    synth.playClick();
    setSelectedScenarioId(id);
    
    // Automatically pre-load a sample script when clicking standard scenarios
    const selected = SCENARIOS.find((s) => s.id === id);
    if (selected) {
      const sampleScript: CompiledVibeScript = {
        compiledScriptId: `AUTO-${id.substring(0, 4).toUpperCase()}`,
        scriptName: `${id.replace("-", "_")}_preset`,
        codeBlock: `/**
 * @title ${id.replace("-", "_")}_preset
 * @status PRE_ARMED
 */
import { WorkstationGuard, WebcamSensor } from "vibe-cyber-core";

const guard = new WorkstationGuard({
  cooldownPeriodMs: 2000,
  lockdownStrictness: "HIGH"
});

guard.on("presence_lost", () => {
  guard.lockTerminal();
  console.log("[SECURITY] Absent - Terminal guarded.");
});`,
        explanations: selected.description,
        securityScore: 80,
        recommends: [
          "Maintain idle-timeout triggers standard on your system deck.",
          "Use physical boundaries or locks around fragile office cubicles."
        ],
        incidentSimulationLogs: [
          `[SYS] Initialized auto preset config for ${selected.name}.`
        ]
      };
      onScriptLoaded(sampleScript);
    }
  };

  const handleToggleVolume = () => {
    const nextState = !volumeActive;
    setVolumeActive(nextState);
    if (nextState) {
      synth.playClick();
    }
  };

  return (
    <div id="soc-dashboard-deck" className="space-y-6">
      {/* 1. Header Hero Panel */}
      <section className="bg-slate-900/40 p-6 rounded-2xl border border-blue-900/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[radial-gradient(ellipse_at_top,rgba(30,58,138,0.15)_0%,rgba(0,0,0,0)_60%)] relative">
        <div className="absolute top-3 right-3 text-[10px] font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/60 leading-none">
          <Database className="w-3 h-3 text-emerald-400" />
          <span>SOC FEED CURRENT TIME: {new Date().toISOString().substring(0,10)}</span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-blue-500 animate-pulse" />
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest font-extrabold">
              CYBER OPERATIONS CENTER
            </span>
          </div>
          <h2 className="text-xl font-bold text-gray-100 font-mono tracking-tight">
            Workstation Guard Terminal Panel
          </h2>
          <p className="text-xs text-gray-400 max-w-xl font-sans leading-relaxed">
            Protect your desk keys from office hijackers, coworkers, cats or tailgaters. Compile secure instruction policies via <strong>Vibe Code Academy</strong> below, test motion parameters, and lock the sandbox!
          </p>
        </div>

        {/* Master Trigger lock */}
        <button
          id="btn-activate-guard"
          onClick={handleActivateClick}
          className="bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/25 text-white py-3.5 px-6 rounded-xl font-mono text-xs font-bold tracking-wider flex items-center justify-center gap-2.5 transition active:scale-95 shrink-0 select-none cursor-pointer"
        >
          <Shield className="w-4.5 h-4.5 animate-pulse" />
          ACTIVATE WORKSTATION GUARD
        </button>
      </section>

      {/* 2. Primary Layout: Grid metrics, Scenario Selector & Live camera feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Diagnostics and Scenario Selection */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Sub-grid metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Status Card */}
            <div className="bg-[#0b101c] p-4 border border-blue-900/20 rounded-xl flex items-center gap-3 shadow-sm relative overflow-hidden">
              <div className="absolute top-1 right-2 text-[8px] text-slate-700 font-mono">CODE_0</div>
              <div className="bg-blue-950 p-2.5 rounded-lg border border-blue-900/30">
                <Shield className="w-5 h-5 text-blue-400" />
              </div>
              <div className="font-mono">
                <span className="text-[9px] text-gray-500 uppercase block leading-none mb-1">TERMINAL SHIELD</span>
                <span className="text-xs font-bold text-gray-200 uppercase">
                  {activeScript ? "ARMED & CUSTOMIZED" : "ARMED (STATIC_LOCK)"}
                </span>
              </div>
            </div>

            {/* Risk Index Card */}
            <div className="bg-[#0b101c] p-4 border border-blue-900/20 rounded-xl flex items-center gap-3 shadow-sm relative overflow-hidden">
              <div className="absolute top-1 right-2 text-[8px] text-slate-700 font-mono">INDEX_8</div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
              </div>
              <div className="font-mono">
                <span className="text-[9px] text-gray-500 uppercase block leading-none mb-1">BREACH VULNERABILITY</span>
                <span className="text-xs font-bold text-gray-200 uppercase">
                  {selectedScenario.threatLevel === "LOW" && <span className="text-green-400">🛡️ MINIMAL (LOW)</span>}
                  {selectedScenario.threatLevel === "MEDIUM" && <span className="text-amber-400">⚠️ MODERATE (MED)</span>}
                  {selectedScenario.threatLevel === "HIGH" && <span className="text-red-400">🔥 VULNERABLE (HIGH)</span>}
                </span>
              </div>
            </div>

            {/* Audio Toggle sound feedback */}
            <button
              id="volume-toggle-btn"
              onClick={handleToggleVolume}
              className="bg-[#0b101c] hover:bg-[#0f1627] p-4 border border-blue-900/20 rounded-xl flex items-center gap-3 shadow-sm justify-between w-full text-left font-mono transition cursor-pointer select-none border-dashed"
            >
              <div className="flex items-center gap-3">
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <Volume2 className={`w-5 h-5 ${volumeActive ? "text-emerald-400" : "text-gray-500"}`} />
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 uppercase block leading-none mb-1">AUDITORY SIRENS</span>
                  <span className="text-xs font-bold text-gray-200">
                    {volumeActive ? "SYNTHS ENABLED" : "MUTED"}
                  </span>
                </div>
              </div>
              <div className={`w-2.5 h-2.5 rounded-full ${volumeActive ? "bg-emerald-500 animate-pulse" : "bg-gray-700"}`} />
            </button>

          </div>

          {/* Stepping Away Scenario Selector */}
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-blue-900/30">
            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest block mb-1">
              🎯 SELECT STEPPING-AWAY THREAT TARGET
            </h3>
            <p className="text-[11px] text-gray-400 mb-4 font-sans leading-relaxed">
              Why are you stepping away? Select a situational challenge profile to automatically configure the simulated agent bounds:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SCENARIOS.map((scen) => (
                <button
                  key={scen.id}
                  id={`scenario-card-${scen.id}`}
                  onClick={() => handleScenarioChange(scen.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-300 select-none cursor-pointer flex flex-col justify-between h-36 ${
                    selectedScenarioId === scen.id
                      ? "bg-blue-950/40 border-blue-600 shadow-md shadow-blue-500/10"
                      : "bg-[#0b111e]/90 hover:bg-slate-800/80 border-slate-850"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                        scen.threatLevel === "LOW"
                          ? "bg-emerald-950/80 text-emerald-400 border border-emerald-900"
                          : scen.threatLevel === "MEDIUM"
                          ? "bg-amber-950/80 text-amber-400 border border-amber-900"
                          : "bg-red-950/80 text-red-500 border border-red-900"
                      }`}>
                        {scen.threatLevel} RISK
                      </span>
                    </div>

                    <h4 className="text-xs font-mono font-bold text-gray-200 mt-2 truncate">
                      {scen.name}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-sans leading-tight line-clamp-3">
                      {scen.description}
                    </p>
                  </div>

                  <span className="text-[9px] font-mono text-blue-400 tracking-wider font-semibold block mt-1.5 uppercase">
                    LOCK: {scen.recommendedLocktimeSeconds} SECS
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Live Sentinel Proximity Scanner (Webcam or Hologram simulator view) */}
        <div className="lg:col-span-4">
          <CameraStream
            useRealCamera={useRealCamera}
            onPresenceLost={() => synth.playBreach()}
            onMotionDetected={() => {}}
            isArmed={true}
          />

          {/* Real camera toggle hardware buttons */}
          <div className="mt-3 bg-slate-900/60 p-4 rounded-xl border border-blue-900/30">
            <h4 className="text-[10px] font-mono text-blue-400 uppercase tracking-widest block mb-1">
              SENTINEL CAMERA SOURCE
            </h4>
            <p className="text-[10px] text-gray-400 mb-2 font-sans leading-snug">
              Allow camera credentials to enable local pixel analysis or simulate using custom matrices.
            </p>

            <div className="flex items-center justify-between gap-2 border-t border-slate-800/60 pt-2.5">
              <label htmlFor="use-real-camera-checkbox" className="text-xs font-mono text-gray-300">
                {useRealCamera ? "ACTIVE HARDWARE MODE" : "DIGITAL ROTATIONAL MODE"}
              </label>
              <input
                type="checkbox"
                id="use-real-camera-checkbox"
                checked={useRealCamera}
                onChange={(e) => {
                  synth.playClick();
                  setUseRealCamera(e.target.checked);
                }}
                className="w-4 h-4 bg-slate-900 border-slate-800 rounded text-blue-600 focus:ring-blue-900"
              />
            </div>
          </div>
        </div>

      </div>

      {/* 3. Vibe Code Academy Interface Screen */}
      <section className="bg-slate-950/40 p-5 rounded-2xl border border-blue-900/20">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-900 pb-3">
          <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
          <h3 className="text-sm font-mono font-bold text-gray-200 uppercase tracking-wider">
            🛡️ VIBE CODE ACADEMY: AI CUSTOM REINFORCEMENTS
          </h3>
        </div>

        {/* Compile Area */}
        <VibeIDE
          scenarioId={selectedScenarioId}
          onScriptLoaded={onScriptLoaded}
        />
      </section>

      {/* 4. Guard logs / Session stats history tracker */}
      <section className="bg-[#070b13] border border-blue-900/25 p-4 rounded-2xl">
        <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2.5">
          📊 HISTORICAL SENSING AUDIT SUMMARY
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="bg-slate-900/25 p-3 rounded-lg border border-slate-900">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">SENSING CYCLES RUN</span>
            <span className="text-lg font-mono font-bold text-blue-400">{historicalLogs.length + 3}</span>
          </div>
          <div className="bg-slate-900/25 p-3 rounded-lg border border-slate-900">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">COMPILER MATCH RATE</span>
            <span className="text-lg font-mono font-bold text-emerald-400">100% SUCCESS</span>
          </div>
          <div className="bg-slate-900/25 p-3 rounded-lg border border-slate-900">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">BREACH INTERRUPTS REGISTERED</span>
            <span className="text-lg font-mono font-bold text-red-500">
              {historicalLogs.filter((l) => l.level === "ALERT").length}
            </span>
          </div>
          <div className="bg-slate-900/25 p-3 rounded-lg border border-slate-900">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">ACTIVE SCRIPT IN BUFFER</span>
            <span className="text-xs font-mono font-bold text-gray-300 truncate block mt-1.5 px-2">
              {activeScript?.scriptName || "Default_Lock_Policy"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
