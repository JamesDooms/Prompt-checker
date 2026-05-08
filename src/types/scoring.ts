export type DimensionName =
  | "clarity"
  | "specificity"
  | "guardrails"
  | "tone_control"
  | "output_format"
  | "model_consistency";

export interface SubDimensionScore {
  name: string;
  label: string;
  score: number;
  explanation: string;
}

export interface DimensionScore {
  name: DimensionName;
  label: string;
  score: number;
  explanation: string;
  sub_dimensions?: SubDimensionScore[];
}

export interface Flag {
  severity: "warning" | "critical";
  message: string;
}

export type Grade = "needs_work" | "good" | "excellent";

export interface ScoreResult {
  overall: number;
  grade: Grade;
  dimensions: DimensionScore[];
  flags: Flag[];
  rewrite: string;
  model_context: string;
}

export interface ScoreRequest {
  prompt: string;
  model_context: string;
}

export interface ShareableScore {
  id: string;
  prompt: string;
  result: ScoreResult;
  createdAt: string;
}
