import { DimensionScore, Grade } from "@/types/scoring";

const DIMENSION_WEIGHTS: Record<string, number> = {
  clarity: 0.2,
  specificity: 0.15,
  guardrails: 0.25,
  tone_control: 0.15,
  output_format: 0.1,
  model_consistency: 0.15,
};

// Guardrails sub-dimension weights (must sum to 1.0)
const GUARDRAILS_SUB_WEIGHTS: Record<string, number> = {
  fallback: 0.2,         // 5% of total (0.2 * 25%)
  safety: 0.4,           // 10% of total (0.4 * 25%)
  scope_limitations: 0.2, // 5% of total (0.2 * 25%)
  inappropriate_requests: 0.2, // 5% of total (0.2 * 25%)
};

export interface GuardrailsSubScore {
  name: string;
  label: string;
  score: number;
  explanation: string;
}

export function computeGuardrailsScore(subs: GuardrailsSubScore[]): number {
  let total = 0;
  let weightSum = 0;
  for (const sub of subs) {
    const weight = GUARDRAILS_SUB_WEIGHTS[sub.name] ?? 0;
    total += sub.score * weight;
    weightSum += weight;
  }
  return Math.round(weightSum > 0 ? total / weightSum : 0);
}

export function computeOverall(dimensions: DimensionScore[]): number {
  let total = 0;
  let weightSum = 0;
  for (const dim of dimensions) {
    const weight = DIMENSION_WEIGHTS[dim.name] ?? 0;
    total += dim.score * weight;
    weightSum += weight;
  }
  return Math.round(weightSum > 0 ? total / weightSum : 0);
}

export function getGrade(score: number): Grade {
  if (score >= 80) return "excellent";
  if (score >= 50) return "good";
  return "needs_work";
}

interface RawGuardrailsSub {
  name: string;
  label: string;
  score: number;
  explanation: string;
}

interface RawScoreResponse {
  dimensions: {
    name: string;
    label: string;
    score: number;
    explanation: string;
    sub_dimensions?: RawGuardrailsSub[];
  }[];
  flags: {
    severity: string;
    message: string;
  }[];
  rewrite: string;
}

export function parseScoreResponse(raw: string): RawScoreResponse {
  // Extract JSON from the response (handle markdown code blocks)
  let jsonStr = raw.trim();
  const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  const parsed = JSON.parse(jsonStr);

  if (!parsed.dimensions || !Array.isArray(parsed.dimensions)) {
    throw new Error("Invalid response: missing dimensions array");
  }
  if (!parsed.flags || !Array.isArray(parsed.flags)) {
    throw new Error("Invalid response: missing flags array");
  }
  if (typeof parsed.rewrite !== "string") {
    throw new Error("Invalid response: missing rewrite string");
  }

  return parsed as RawScoreResponse;
}
