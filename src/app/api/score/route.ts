import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { nanoid } from "nanoid";
import { buildScoringPrompt } from "@/lib/scoring-prompt";
import { parseScoreResponse, computeOverall, computeGuardrailsScore, getGrade } from "@/lib/score-utils";
import { ScoreResult, DimensionScore, Flag } from "@/types/scoring";
import { saveScore } from "@/lib/score-store";

const VALID_MODELS = ["gpt-4o", "claude-sonnet", "claude-opus", "gemini-2.5-pro"];
const MAX_PROMPT_LENGTH = 50000;

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { prompt, model_context } = body;

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      { error: `Prompt must be under ${MAX_PROMPT_LENGTH.toLocaleString()} characters` },
      { status: 400 }
    );
  }

  if (!model_context || !VALID_MODELS.includes(model_context)) {
    return NextResponse.json(
      { error: `Invalid model. Choose from: ${VALID_MODELS.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const scoringPrompt = buildScoringPrompt(prompt, model_context);

    // Use user-provided key if available, otherwise fall back to server key
    const userKey = request.headers.get("x-user-api-key");
    const apiKey = userKey?.trim() || process.env.SCORER_ANTHROPIC_KEY || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }
    const anthropic = new Anthropic({ apiKey });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      temperature: 0,
      messages: [{ role: "user", content: scoringPrompt }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    const parsed = parseScoreResponse(responseText);

    const dimensions: DimensionScore[] = parsed.dimensions.map((d) => {
      const dim: DimensionScore = {
        name: d.name as DimensionScore["name"],
        label: d.label,
        score: Math.max(0, Math.min(100, Math.round(d.score))),
        explanation: d.explanation,
      };

      // Attach guardrails sub-dimensions and recompute score from them
      if (d.name === "guardrails" && d.sub_dimensions?.length) {
        dim.sub_dimensions = d.sub_dimensions.map((s) => ({
          name: s.name,
          label: s.label,
          score: Math.max(0, Math.min(100, Math.round(s.score))),
          explanation: s.explanation,
        }));
        dim.score = computeGuardrailsScore(dim.sub_dimensions);
      }

      return dim;
    });

    const flags: Flag[] = parsed.flags.map((f) => ({
      severity: f.severity === "critical" ? "critical" : "warning",
      message: f.message,
    }));

    const overall = computeOverall(dimensions);
    const grade = getGrade(overall);

    const result: ScoreResult = {
      overall,
      grade,
      dimensions,
      flags,
      rewrite: parsed.rewrite,
      model_context,
    };

    // Generate share ID and store the result
    const shareId = nanoid(10);
    saveScore({
      id: shareId,
      prompt: prompt.trim(),
      result,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ...result, shareId });
  } catch (error) {
    console.error("Scoring error:", error);
    return NextResponse.json(
      { error: "Failed to analyze prompt. Please try again." },
      { status: 500 }
    );
  }
}
