/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Terminal, Cpu, Play, Check, AlertCircle, RefreshCw, Layers, ShieldAlert, Sparkles, BookOpen } from "lucide-react";
import { CompiledVibeScript } from "../types";
import { synth } from "../utils/audioSynth";

interface VibeIDEProps {
  onScriptLoaded: (script: CompiledVibeScript) => void;
  scenarioId: string;
}

const PRESETS = [
  {
    title: "🔒 Visual Absence Sentinel",
    prompt: "Monitor face proximity index. If I disappear for longer than 4 seconds, activate visual lockdown grid immediately and output '[SYS_GUARD] LOCK CONSTRAINTS VIOLATED' to logs."
  },
  {
    title: "🚨 Emergency Audio Klaxon",
    prompt: "If anyone presses key combinations while I'm away (like Spacebar or Enter), synthesize a rapid sweeping siren at 880Hz frequency, flash blood-red strobe warning panel, and trigger full lockdown mode."
  },
  {
    title: "📟 Silent Watchdog & Pager Scan",
    prompt: "Initialize a heartbeat cycle checking workstation presence. If unknown subjects trigger movement, send a mock security ping to standard syslog with intrusion vector coordinates. Keep sound output silent."
  }
];

export default function VibeIDE({ onScriptLoaded, scenarioId }: VibeIDEProps) {
  const [prompt, setPrompt] = useState<string>("");
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [errorString, setErrorString] = useState<string | null>(null);
  const [compiledResult, setCompiledResult] = useState<CompiledVibeScript | null>(null);
  const [justLoaded, setJustLoaded] = useState<boolean>(false);

  const handleCompile = async (vibePrompt: string = prompt) => {
    if (!vibePrompt || vibePrompt.trim() === "") {
      setErrorString("Please choose a template or enter custom prompt instructions to Vibe Code your system lock.");
      return;
    }

    synth.playClick();
    setIsCompiling(true);
    setErrorString(null);
    setJustLoaded(false);

    try {
      const response = await fetch("/api/compile-vibe-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: vibePrompt, scenarioId }),
      });

      if (!response.ok) {
        throw new Error("Compilation server returned an error.");
      }

      const data: CompiledVibeScript = await response.json();
      setCompiledResult(data);
      synth.playSuccess();
    } catch (e: any) {
      console.error(e);
      setErrorString("Fail to compile Vibe Code via backend API: " + e.message);
      synth.playBreach();
    } finally {
      setIsCompiling(false);
    }
  };

  const handleApplyScript = () => {
    if (!compiledResult) return;
    synth.playLockArmed();
    onScriptLoaded(compiledResult);
    setJustLoaded(true);
    setTimeout(() => setJustLoaded(false), 2000);
  };

  return (
    <div id="vibe-code-ide" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left panel: Code generator interface */}
      <div className="lg:col-span-5 bg-slate-900/60 p-4 rounded-xl border border-blue-900/40 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              VIBE-CODE SYSTEM INSTRUCTIONS
            </h3>
          </div>

          <p className="text-xs text-gray-400 mb-4 font-sans leading-relaxed">
            Instruct your workstation's sentinel agent using natural language prompts. Our server-side neural complier will transpile this into reactive guarding algorithms.
          </p>

          {/* Quick presets */}
          <div className="mb-4">
            <label className="text-[10px] font-mono text-blue-400 uppercase tracking-wider block mb-1">
              Select Defense Presets
            </label>
            <div className="space-y-1.5">
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  id={`preset-btn-${idx}`}
                  onClick={() => {
                    setPrompt(preset.prompt);
                    setErrorString(null);
                    synth.playClick();
                  }}
                  className="w-full text-left bg-[#0c111e]/80 hover:bg-slate-800/80 px-3 py-2 border border-slate-800 hover:border-blue-950 rounded-lg text-xs transition duration-150 text-gray-300 font-mono tracking-tight"
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Entry Box */}
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="user-guard-prompt" className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">
                Custom Instruction Language
              </label>
              <span className="text-[9px] font-mono text-gray-500">PROMPT EDITOR</span>
            </div>
            <textarea
              id="user-guard-prompt"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (errorString) setErrorString(null);
              }}
              placeholder="e.g. If my visual presence is lost, lock workstation terminal within 3 seconds, turn off background telemetry scans, and sweep a defensive noise pulse if keys are pressed..."
              className="w-full h-32 bg-[#060a13] text-gray-200 p-2.5 rounded-lg border border-slate-800 focus:border-blue-600 focus:outline-none text-xs font-mono placeholder-gray-600 focus:ring-1 focus:ring-blue-900"
            />
          </div>

          {errorString && (
            <div className="mb-3 p-2.5 bg-red-950/50 border border-red-900/60 rounded-lg text-red-400 text-xs flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorString}</span>
            </div>
          )}
        </div>

        {/* Action controls */}
        <button
          id="compile-command-btn"
          disabled={isCompiling}
          onClick={() => handleCompile()}
          className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center justify-center gap-1.5 transition-all duration-300 ${
            isCompiling
              ? "bg-slate-800 text-slate-500 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer hover:shadow-lg hover:shadow-blue-500/20 active:scale-95"
          }`}
        >
          {isCompiling ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              COMPILING LOGIC VECTORS via GEMINI...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              COMPILE & SYNC INSTRUCTIONS
            </>
          )}
        </button>
      </div>

      {/* Right panel: Compilation feedback & Synthesized script output */}
      <div className="lg:col-span-7 bg-[#0a0f1d] border border-blue-900/30 rounded-xl overflow-hidden p-4 flex flex-col justify-between">
        {!compiledResult && !isCompiling ? (
          // Neutral empty state
          <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-lg bg-slate-900/25">
            <Terminal className="w-10 h-10 text-slate-700 mb-2.5 animate-pulse" />
            <span className="text-xs font-mono text-gray-500 uppercase tracking-widest block mb-1">
              Awaiting Neural Transpiler
            </span>
            <p className="text-[11px] text-gray-600 max-w-sm font-sans mx-auto leading-relaxed">
              Vibe Code prompts will be compiled into real and educational security policies. Click templates on the left or type custom specs to begin compiling.
            </p>
          </div>
        ) : isCompiling ? (
          // Compilation Loading skeleton
          <div className="h-full flex flex-col justify-center p-6 space-y-4">
            <div className="flex items-center gap-2 text-blue-400 font-mono text-xs animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
              <span>TRANSPILING USER INTENT TO SECURITY LOOPS...</span>
            </div>
            <div className="space-y-2.5">
              <div className="h-4 bg-slate-900 rounded w-1/4 animate-pulse" />
              <div className="h-16 bg-slate-900 rounded w-full animate-pulse" />
              <div className="h-12 bg-slate-900 rounded w-3/4 animate-pulse" />
              <div className="h-10 bg-slate-900 rounded w-2/3 animate-pulse" />
            </div>
            <span className="text-[10px] text-gray-500 font-mono leading-tight">
              Loading security guidelines & compiling audio sweep arrays for sandboxed operations...
            </span>
          </div>
        ) : (
          // Compiled Script Output Screen
          <div className="flex flex-col justify-between h-full space-y-4">
            <div>
              {/* Header script info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="text-[10px] text-blue-400 font-mono tracking-wider uppercase font-semibold">
                      CHIP: {compiledResult?.compiledScriptId}
                    </span>
                  </div>
                  <h4 className="text-sm font-mono font-bold text-gray-100">
                    {compiledResult?.scriptName}.js
                  </h4>
                </div>

                {/* Cyber Security Score Indicator */}
                <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800 px-3 shrink-0">
                  <div className="text-left font-mono leading-none">
                    <div className="text-[8px] text-gray-500 uppercase">SECURITY RATIO</div>
                    <span
                      className={`text-sm font-bold ${
                        compiledResult!.securityScore > 85
                          ? "text-green-400"
                          : compiledResult!.securityScore > 65
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {compiledResult?.securityScore}%
                    </span>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shrink-0" />
                </div>
              </div>

              {/* Pseudo Code Block */}
              <div className="mt-3 relative">
                <div className="absolute top-2 right-2 text-[9px] font-mono text-gray-600 bg-[#060a13] px-2 py-0.5 rounded border border-slate-800">
                  TS VIBE-CODE
                </div>
                <pre className="text-[11px] font-mono whitespace-pre bg-[#04070e] text-emerald-400 border border-slate-900 p-3 h-52 overflow-y-auto rounded-lg shadow-inner select-all leading-relaxed">
                  <code>{compiledResult?.codeBlock}</code>
                </pre>
              </div>

              {/* Training Concept (Explanation) */}
              <div className="mt-4 bg-[#08121f] rounded-lg border border-blue-900/20 p-2.5 flex gap-2">
                <BookOpen className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="font-sans">
                  <span className="text-[10px] font-mono text-sky-400 block uppercase font-bold tracking-wider mb-0.5">
                    CYBERSECURITY CONCEPT LEARNING
                  </span>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    {compiledResult?.explanations}
                  </p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="mt-3 space-y-1.5">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">
                  🛡️ ARCHITECT RECOMMENDATIONS
                </span>
                <div className="space-y-1">
                  {compiledResult?.recommends.map((rec, id) => (
                    <div key={id} className="text-[11px] font-sans text-gray-400 flex items-start gap-1">
                      <span className="text-blue-500 shrink-0 mt-0.5 font-mono">•</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Load Script button */}
            <button
              id="apply-guard-script-btn"
              onClick={handleApplyScript}
              className={`w-full py-2.5 rounded-lg text-xs font-mono font-semibold tracking-wider flex items-center justify-center gap-1.5 transition-all duration-200 border ${
                justLoaded
                  ? "bg-green-950/40 border-green-700 text-green-400"
                  : "bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 text-white cursor-pointer select-none"
              }`}
            >
              {justLoaded ? (
                <>
                  <Check className="w-4 h-4 animate-bounce" />
                  GUARD COGNITIVE ENGINE SYNCHRONIZED!
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  LOAD COMPILED AGENT TO WORKSTATION SHIELD
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
