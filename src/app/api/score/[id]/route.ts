import { NextRequest, NextResponse } from "next/server";
import { getScore } from "@/lib/score-store";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const entry = getScore(params.id);

  if (!entry) {
    return NextResponse.json(
      { error: "Score not found or expired" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: entry.id,
    prompt: entry.prompt,
    result: entry.result,
    createdAt: entry.createdAt,
  });
}
