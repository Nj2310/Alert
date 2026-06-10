/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SecurityScenario {
  id: string;
  name: string;
  description: string;
  recommendedLocktimeSeconds: number;
  threatLevel: "LOW" | "MEDIUM" | "HIGH";
  iconName: string;
  defaultPrompt: string;
}

export interface SecurityLogEntry {
  timestamp: string;
  level: "INFO" | "WARN" | "ALERT" | "SUCCESS";
  message: string;
}

export interface CompiledVibeScript {
  compiledScriptId: string;
  scriptName: string;
  codeBlock: string;
  explanations: string;
  securityScore: number;
  recommends: string[];
  incidentSimulationLogs: string[];
}

export interface SimulatedAttacker {
  id: string;
  name: string;
  triggerTimeSeconds: number;
  type: "TAILGATER" | "KEYBOARD_TAMPER" | "ABSENCE_TIMEOVER" | "CAT_ATTACK";
  resolved: boolean;
  message: string;
}
