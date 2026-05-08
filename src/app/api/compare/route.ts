import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { nanoid } from "nanoid";
import { buildScoringPrompt } from "@/lib/scoring-prompt";
import { parseScoreResponse, computeOverall, computeGuardrailsScore, getGrade } from "@/lib/score-utils";
import { ScoreResult, DimensionScore, Flag } from "@/types/scoring";
import { saveComparison } from "@/lib/score-store";

const VALID_MODELS = ["gpt-4o", "claude-sonnet", "claude-opus", "gemini-2.5-pro"];

function buildResult(
  parsed: ReturnType<typeof parseScoreResponse>,
  modelContext: string
): ScoreResult {
  const dimensions: DimensionScore[] = parsed.dimensions.map((d) => {
    const dim: DimensionScore = {
      name: d.name as DimensionScore["name"],
      label: d.label,
      score: Math.max(0, Math.min(100, Math.round(d.score))),
      explanation: d.explanation,
    };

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

  return { overall, grade, dimensions, flags, rewrite: parsed.rewrite, model_context: modelContext };
}

export async function POST(request: NextRequest) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { promptA, promptB, model_context } = body;

  if (!promptA?.trim() || !promptB?.trim()) {
    return NextResponse.json({ error: "Both prompts are required" }, { status: 400 });
  }

  if (promptA.length > 50000 || promptB.length > 50000) {
    return NextResponse.json({ error: "Each prompt must be under 50,000 characters" }, { status: 400 });
  }

  if (!model_context || !VALID_MODELS.includes(model_context)) {
    return NextResponse.json(
      { error: `Invalid model. Choose from: ${VALID_MODELS.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    // Use user-provided key if available, otherwise fall back to server key
    const userKey = request.headers.get("x-user-api-key");
    const apiKey = userKey?.trim() || process.env.SCORER_ANTHROPIC_KEY || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }
    const anthropic = new Anthropic({ apiKey });

    // Score both prompts in parallel
    const [responseA, responseB] = await Promise.all([
      anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        temperature: 0,
        messages: [{ role: "user", content: buildScoringPrompt(promptA.trim(), model_context) }],
      }),
      anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        temperature: 0,
        messages: [{ role: "user", content: buildScoringPrompt(promptB.trim(), model_context) }],
      }),
    ]);

    const textA = responseA.content[0].type === "text" ? responseA.content[0].text : "";
    const textB = responseB.content[0].type === "text" ? responseB.content[0].text : "";

    const resultA = buildResult(parseScoreResponse(textA), model_context);
    const resultB = buildResult(parseScoreResponse(textB), model_context);

    const comparisonId = nanoid(10);
    saveComparison({
      id: comparisonId,
      promptA: promptA.trim(),
      promptB: promptB.trim(),
      resultA,
      resultB,
      modelContext: model_context,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ resultA, resultB, comparisonId });
  } catch (error) {
    console.error("Comparison error:", error);
    return NextResponse.json(
      { error: "Failed to compare prompts. Please try again." },
      { status: 500 }
    );
  }
}
