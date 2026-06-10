/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Camera, ShieldAlert, Monitor, Sparkles } from "lucide-react";

interface CameraStreamProps {
  useRealCamera: boolean;
  onPresenceLost: () => void;
  onMotionDetected: () => void;
  isArmed: boolean;
}

export default function CameraStream({
  useRealCamera,
  onPresenceLost,
  onMotionDetected,
  isArmed,
}: CameraStreamProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [motionValue, setMotionValue] = useState<number>(0);
  const [presenceValue, setPresenceValue] = useState<number>(100); // 100 means fully present, 0 means absent
  const lastFrameData = useRef<Uint8ClampedArray | null>(null);
  const absenceTimer = useRef<number | null>(null);

  // Toggle Video Stream on/off
  useEffect(() => {
    if (useRealCamera && isArmed) {
      setCameraError(null);
      navigator.mediaDevices
        .getUserMedia({ video: { width: 400, height: 300 } })
        .then((s) => {
          setStream(s);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          console.error("Camera access denied:", err);
          setCameraError("Camera access denied or unavailable. Running in simulated hologram mode.");
        });
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [useRealCamera, isArmed]);

  const stopStream = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Canvas Animation loop for hud drawings & pixel motion analysis
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let scanY = 0;
    let scanDir = 1;
    let fakeFlicker = 0;

    // Simulated Target Variables
    let fakeBoxX = 150;
    let fakeBoxY = 100;
    let fakeBoxTargetX = 150;
    let fakeBoxTargetY = 100;
    let absenceCounter = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      // Clear secondary
      ctx.fillStyle = "#0c101a";
      ctx.fillRect(0, 0, width, height);

      // Simple scanning overlay
      scanY += scanDir * 1.5;
      if (scanY > height || scanY < 0) {
        scanDir *= -1;
      }

      // Draw real video input onto canvas for pixel checks
      if (stream && videoRef.current && videoRef.current.readyState === 4) {
        try {
          ctx.save();
          // Mirror camera feed for normal visual feedback
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(videoRef.current, 0, 0, width, height);
          ctx.restore();

          // Motion analysis via pixel values difference
          const frameData = ctx.getImageData(0, 0, width, height);
          const pixels = frameData.data;

          if (lastFrameData.current) {
            let diffCount = 0;
            const threshold = 35; // sensitivity threshold for pixel level difference
            const step = 4; // Check every 4th pixel to keep performance superb

            for (let i = 0; i < pixels.length; i += step * 4) {
              const r1 = pixels[i];
              const g1 = pixels[i + 1];
              const b1 = pixels[i + 2];

              const r2 = lastFrameData.current[i];
              const g2 = lastFrameData.current[i + 1];
              const b2 = lastFrameData.current[i + 2];

              const diff = Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
              if (diff > threshold * 3) {
                diffCount++;
              }
            }

            const totalSampledPixels = pixels.length / (step * 4);
            const motionRatio = diffCount / totalSampledPixels;
            const motionPercent = Math.min(Math.round(motionRatio * 100 * 5), 100);
            
            setMotionValue(motionPercent);

            if (motionPercent > 18) {
              onMotionDetected();
            }

            // Simple face presence simulation based on average brightness variation or basic parameters
            // When webcam has continuous high motion but keeps stable average brightness, they are present.
            // If they step away, average pixel variance goes down. Let's make face analysis intuitive!
            let totalBrightness = 0;
            for (let i = 0; i < pixels.length; i += step * 20) {
              totalBrightness += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
            }
            const avgBrightness = totalBrightness / (pixels.length / (step * 20));
            // Let's emulate a presence rating
            const pr = Math.max(0, Math.min(100, Math.round(100 - Math.abs(avgBrightness - 120) * 0.4)));
            setPresenceValue(pr);
          }

          lastFrameData.current = pixels;
        } catch (e) {
          // Cross-origin safe bypass
        }
      } else {
        // Simulated Cyber Hologram Graphics (if webcam is unconfigured or simulated)
        // Let's construct a glowing digital avatar outline!
        ctx.strokeStyle = isArmed ? "rgba(34, 197, 94, 0.25)" : "rgba(59, 130, 246, 0.25)";
        ctx.lineWidth = 1;
        
        // Grid pattern
        for (let i = 0; i < width; i += 25) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, height);
          ctx.stroke();
        }
        for (let i = 0; i < height; i += 25) {
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(width, i);
          ctx.stroke();
        }

        // Animated target tracking box
        if (Math.abs(fakeBoxX - fakeBoxTargetX) < 5) {
          fakeBoxTargetX = Math.random() * (width - 120) + 60;
          fakeBoxTargetY = Math.random() * (height - 120) + 60;
        }
        fakeBoxX += (fakeBoxTargetX - fakeBoxX) * 0.05;
        fakeBoxY += (fakeBoxTargetY - fakeBoxY) * 0.05;

        // Face outline simulation
        ctx.beginPath();
        ctx.arc(fakeBoxX, fakeBoxY, 40, 0, Math.PI * 2);
        ctx.strokeStyle = idxColor(isArmed);
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(fakeBoxX - 25, fakeBoxY + 30);
        ctx.quadraticCurveTo(fakeBoxX, fakeBoxY + 45, fakeBoxX + 25, fakeBoxY + 30);
        ctx.stroke();

        // Shoulders
        ctx.beginPath();
        ctx.moveTo(fakeBoxX - 60, height);
        ctx.quadraticCurveTo(fakeBoxX - 50, fakeBoxY + 70, fakeBoxX - 35, fakeBoxY + 50);
        ctx.lineTo(fakeBoxX + 35, fakeBoxY + 50);
        ctx.quadraticCurveTo(fakeBoxX + 50, fakeBoxY + 70, fakeBoxX + 60, height);
        ctx.strokeStyle = "rgba(59, 130, 246, 0.4)";
        ctx.stroke();

        // Draw crosshairs around simulated face
        ctx.strokeStyle = isArmed ? "#22c55e" : "#3b82f6";
        ctx.lineWidth = 1;
        ctx.strokeRect(fakeBoxX - 50, fakeBoxY - 50, 100, 100);
        
        // Corner indicators
        ctx.beginPath();
        ctx.moveTo(fakeBoxX - 60, fakeBoxY - 50); ctx.lineTo(fakeBoxX - 50, fakeBoxY - 50); ctx.lineTo(fakeBoxX - 50, fakeBoxY - 60);
        ctx.moveTo(fakeBoxX + 60, fakeBoxY - 50); ctx.lineTo(fakeBoxX + 50, fakeBoxY - 50); ctx.lineTo(fakeBoxX + 50, fakeBoxY - 60);
        ctx.moveTo(fakeBoxX - 60, fakeBoxY + 50); ctx.lineTo(fakeBoxX - 50, fakeBoxY + 50); ctx.lineTo(fakeBoxX - 50, fakeBoxY + 60);
        ctx.moveTo(fakeBoxX + 60, fakeBoxY + 50); ctx.lineTo(fakeBoxX + 50, fakeBoxY + 50); ctx.lineTo(fakeBoxX + 50, fakeBoxY + 60);
        ctx.stroke();

        // Fake telemetry parameters
        const fakeMotion = Math.round(5 + Math.sin(Date.now() / 300) * 4);
        setMotionValue(isArmed ? fakeMotion : 0);
        
        // Simulate absence randomly if armed to triggers sandbox alerts
        if (isArmed) {
          // 4% chance per 100 frames of stepping out
          if (Math.random() < 0.003 && presenceValue === 100) {
            setPresenceValue(0);
            onPresenceLost();
          } else if (Math.random() < 0.006 && presenceValue === 0) {
            setPresenceValue(100);
          }
        } else {
          setPresenceValue(100);
        }
      }

      // 3. Render HUD layout
      fakeFlicker += 0.02;
      ctx.fillStyle = `rgba(34, 197, 94, ${0.1 + Math.abs(Math.sin(fakeFlicker)) * 0.05})`;

      // Pulse security scan bar
      ctx.fillRect(0, scanY, width, 2);
      ctx.fillStyle = `rgba(34, 197, 94, 0.04)`;
      ctx.fillRect(0, scanY - 30, width, 30);

      // HUD text values
      ctx.font = "10px JetBrains Mono, monospace";
      ctx.fillStyle = isArmed ? "#22c55e" : "#3b82f6";
      ctx.fillText(`MODE: ${stream ? "LOCAL_WEBCAM_MATRIX" : "DIGITAL_COGNITIVE_SIM"}`, 12, 22);
      ctx.fillText(`STATUS: ${isArmed ? "VIGILANT_GUARDING" : "MONITOR_STANDBY"}`, 12, 36);
      ctx.fillText(`LOCKDOWN RISK INDEX: ${(100 - presenceValue)}%`, 12, 50);
      
      const watermarkX = width - 120;
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillText("SECURITY SENTINEL v4", watermarkX, 22);
      const latency = stream ? "8.2ms" : "0.1ms";
      ctx.fillText(`LATENCY: ${latency}`, watermarkX, 36);

      // Render red flashing alert if absence is triggered
      if (isArmed && presenceValue < 50) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, width, height);

        ctx.font = "uppercase bold 14px Inter, sans-serif";
        ctx.fillStyle = "#ef4444";
        ctx.fillText("WARNING: EXCLUSION CRITICAL", width / 2 - 95, height - 30);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [stream, isArmed, presenceValue, onPresenceLost, onMotionDetected]);

  // Color helper
  const idxColor = (armed: boolean) => {
    return armed ? "#22c55e" : "#3b82f6";
  };

  return (
    <div id="security-sentinel-feed" className="bg-[#0b101c] border border-blue-900/40 rounded-xl overflow-hidden p-3 relative shadow-inner">
      {/* Hidden local video element */}
      {useRealCamera && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="hidden"
          width="400"
          height="300"
        />
      )}

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {stream ? (
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
          ) : (
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
          )}
          <span className="text-xs font-mono font-semibold text-gray-300 tracking-wider">
            {useRealCamera ? "ACTIVE HARDWARE CAMERA" : "SENTINEL EMULATOR WAVE"}
          </span>
        </div>
        <div className="text-[10px] font-mono text-gray-400 bg-slate-900 px-2 py-0.5 rounded">
          FPS: 24Hz
        </div>
      </div>

      {cameraError && (
        <div className="absolute top-10 left-3 right-3 bg-red-950/90 text-red-400 text-xs py-2 px-3 border border-red-900 rounded-lg flex items-start gap-2 z-20 font-mono">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          <div>{cameraError}</div>
        </div>
      )}

      {/* Main Radar Screen */}
      <div className="relative aspect-[4/3] w-full rounded bg-[#070b13] overflow-hidden border border-slate-900">
        <canvas
          ref={canvasRef}
          width="400"
          height="300"
          className="w-full h-full block object-cover"
        />

        {/* Real-time scanning telemetry dashboard */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between pointer-events-none">
          <div className="bg-slate-950/80 px-2 py-1 rounded border border-blue-900/30 text-[9px] font-mono leading-tight">
            <div className="text-gray-400 space-y-1">
              <div>
                ABSENCE PROB:{" "}
                <span className={presenceValue < 50 ? "text-red-400 font-bold" : "text-green-400"}>
                  {100 - presenceValue}%
                </span>
              </div>
              <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    presenceValue < 50 ? "bg-red-500" : "bg-green-500"
                  }`}
                  style={{ width: `${100 - presenceValue}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-950/80 px-2 py-1 rounded border border-blue-900/30 text-[9px] font-mono leading-tight text-right">
            <div className="text-gray-400 space-y-1">
              <div>
                MOTION RATIO:{" "}
                <span className={motionValue > 30 ? "text-amber-400 font-bold" : "text-blue-400"}>
                  {motionValue}%
                </span>
              </div>
              <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden ml-auto">
                <div
                  className="h-full bg-blue-500 transition-all duration-150"
                  style={{ width: `${motionValue}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex justify-between items-center bg-[#070b13] p-1.5 rounded border border-blue-900/20 text-[10px] font-mono text-gray-400">
        <div className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" />
          <span>Vibe Agent Scan: ON</span>
        </div>
        <div className="flex gap-2">
          <span>COGNITIVE LOCK: READY</span>
        </div>
      </div>
    </div>
  );
}
