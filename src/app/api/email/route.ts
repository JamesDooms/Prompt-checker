import { NextRequest, NextResponse } from "next/server";
import { addEmailToScore } from "@/lib/score-store";

export async function POST(request: NextRequest) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { email, scoreId } = body;

  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  if (scoreId) {
    addEmailToScore(scoreId, email);
  }

  // In Phase 2, this would save to Supabase
  console.log(`[Email captured] ${email} — score: ${scoreId ?? "none"}`);

  return NextResponse.json({ success: true });
}
