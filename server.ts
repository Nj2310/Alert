import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialize Gemini client to prevent crash if key is missing during first boot
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using simulator fallback.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FALLBACK",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Compile Vibe-Code security scripts using Gemini
app.post("/api/compile-vibe-code", async (req, res) => {
  const { prompt, scenarioId } = req.body;

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing or invalid prompt parameter." });
  }

  const scenarioMeta = {
    "mail-delivery": "Mail Carrier Alert - stepping away for 2-3 mins, focusing on brief but high-sensibility visual absence, low alert delay",
    "meal-prep": "Meal Preparation Guard - stepping away for 15 mins, high persistence, audio siren alarm if tampering detected, biometric-key trigger",
    "exercise-walk": "Exercise Session Watchdog - stepping away for 30+ mins, automatic lockout grid, maximum alert sirens, simulated pager alert"
  }[scenarioId as string] || "General Workstation Lock Guard";

  try {
    const ai = getGeminiClient();

    // If Gemini key is missing or is dummy fallback, return high-quality educational fallback content
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      return res.json(getFallbackCompiledScript(prompt, scenarioId));
    }

    const systemInstruction = `You are a Senior Cyber Threat Intelligence Architect and security trainer. 
Your objective is to translate a user's natural language "Vibe Code" instructions into an educational virtual locked workstation defense script.
The workstation guard is designed to secure terminal keys, monitor camera state, analyze keyboard inputs, and trigger alerts in the selected scenario: "${scenarioMeta}".

Generate a responsive JSON object conforming strictly to the requested schema. Ensure the code block is highly readable simulated JavaScript/TypeScript code using clean cybersecurity event loops (e.g., monitorPresence(), onKeyViolation(), triggerAudioSiren()). Includes lots of realistic cybersecurity tips. Make the log lines match high-fidelity security streams. Do NOT return markdown or explanation text outside the JSON block.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Draft a custom vigilance terminal guard script based on this user Vibe-Code prompt: "${prompt}". Selected scenario context: "${scenarioMeta}".`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "compiledScriptId",
            "scriptName",
            "codeBlock",
            "explanations",
            "securityScore",
            "recommends",
            "incidentSimulationLogs"
          ],
          properties: {
            compiledScriptId: { type: Type.STRING, description: "A unique identifier string like GUARD-V78x" },
            scriptName: { type: Type.STRING, description: "A modern cyber defender script name based on the prompt" },
            codeBlock: { type: Type.STRING, description: "Simulator-compatible code showing hooks or listeners with console statements" },
            explanations: { type: Type.STRING, description: "Educational cybersecurity overview detail explaining why the vibe code works or has risks" },
            securityScore: { type: Type.INTEGER, description: "A evaluated security score rating from 1 to 100 based on prompt viability" },
            recommends: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 concrete physical security or cyber hygiene recommendations"
            },
            incidentSimulationLogs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "5 clean security terminal log timestamps with specific simulated actions"
            }
          }
        }
      }
    });

    const jsonText = response.text?.trim() || "";
    const responseData = JSON.parse(jsonText);
    res.json(responseData);

  } catch (error: any) {
    console.error("Gemini compilation error:", error);
    // Graceful fallback to maintain continuous client experience
    res.json(getFallbackCompiledScript(prompt, scenarioId));
  }
});

// Helper: Generates a high-fidelity mock response when Gemini API is unavailable/unconfigured
function getFallbackCompiledScript(prompt: string, scenarioId: string) {
  const cleanPrompt = prompt.replace(/[^\w\s-]/g, '').slice(0, 50);
  const scriptName = `${cleanPrompt ? cleanPrompt.trim() : "Sentinel"}Guard_v4`;
  const randomId = "GUARD-" + Math.floor(1000 + Math.random() * 9000);
  const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

  return {
    compiledScriptId: randomId,
    scriptName: scriptName,
    codeBlock: `/**
 * @title ${scriptName}
 * @framework Cybersecurity Vibe-Compiler v2.2
 * @scenario ${scenarioId || 'workstation-guard'}
 * @status ACTIVE_VIGILANCE
 */

import { WorkstationGuard, WebcamSensor, AudioSiren } from "vibe-cyber-core";

const guard = new WorkstationGuard({
  cooldownPeriodMs: 3000,
  lockdownStrictness: "HIGH"
});

// User Intent Implementation: "${prompt}"
guard.on("activate", async () => {
  console.log("[SECURITY] Initializing active camera sentinel tracking...");
  await WebcamSensor.startContinuousScan();
  console.log("[OK] Vigilance system armed. Awaiting proximity triggers.");
});

guard.on("presence_lost", () => {
  console.log("[WARN] Subject cleared sensor frame. Commencing auto-lockdown countdown...");
  guard.lockTerminal();
});

guard.on("unauthorized_activity", (event) => {
  console.log("[ALERT] Unauthorized access vector detected!");
  console.log("[INCIDENT] Target details: " + event.source);
  AudioSiren.sirenAlarm({FrequencyHz: 880, durationSeconds: 5});
  guard.flashRedAlertGrid();
});`,
    explanations: `This cyber-guard script registers an event listener to lock down your workstation immediately when the proximity sensor reports you're away. It triggers high-decibel audio synthesized sirens if manual keyboard inputs occur while in lock-state, countering tailgaters and unauthorized desk access.`,
    securityScore: 88,
    recommends: [
      "Keep standard idle-timeouts active under operating system settings regardless of manual lock scripts.",
      "Employ biometric multi-factor hardware (e.g., security keys, smartwatch close-proximity bonds) for high-grade guard integrity.",
      "Never share or output passwords inside lock simulation code blocks."
    ],
    incidentSimulationLogs: [
      `[${nowStr}] [SYS_SEC] Initiating compilation protocol for: "${prompt}"`,
      `[${nowStr}] [VIBE_COMP] Transpiling logic layers - No syntactic errors found.`,
      `[${nowStr}] [SHIELD] Registered webcam motion matrices with 15fps threshold.`,
      `[${nowStr}] [GUARD] Bound alarm feedback sweeps into virtual synthesizer.`,
      `[${nowStr}] [OK] Compile success. Workstation simulation sandbox is primed.`
    ]
  };
}

// 2. Setup dev vite middleware OR static serve
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
