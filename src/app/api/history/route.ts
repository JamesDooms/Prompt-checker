import { NextResponse } from "next/server";
import { getAllScores, getAllComparisons } from "@/lib/score-store";

export async function GET() {
  const scores = getAllScores();
  const comparisons = getAllComparisons();

  return NextResponse.json({ scores, comparisons });
}
