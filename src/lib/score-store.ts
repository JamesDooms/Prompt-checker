import { ScoreResult } from "@/types/scoring";

export interface StoredScore {
  id: string;
  prompt: string;
  result: ScoreResult;
  createdAt: string;
  email?: string;
}

export interface StoredComparison {
  id: string;
  promptA: string;
  promptB: string;
  resultA: ScoreResult;
  resultB: ScoreResult;
  modelContext: string;
  createdAt: string;
}

// In-memory stores — swap to Supabase when ready
const scoreStore = new Map<string, StoredScore>();
const comparisonStore = new Map<string, StoredComparison>();

// Score CRUD
export function saveScore(entry: StoredScore): void {
  scoreStore.set(entry.id, entry);
}

export function getScore(id: string): StoredScore | undefined {
  return scoreStore.get(id);
}

export function getAllScores(): StoredScore[] {
  return Array.from(scoreStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addEmailToScore(id: string, email: string): boolean {
  const entry = scoreStore.get(id);
  if (!entry) return false;
  entry.email = email;
  scoreStore.set(id, entry);
  return true;
}

// Comparison CRUD
export function saveComparison(entry: StoredComparison): void {
  comparisonStore.set(entry.id, entry);
}

export function getComparison(id: string): StoredComparison | undefined {
  return comparisonStore.get(id);
}

export function getAllComparisons(): StoredComparison[] {
  return Array.from(comparisonStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
