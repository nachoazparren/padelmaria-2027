export type Outcome = "win" | "loss" | null;

/** Compara los sets ganados por la pareja indicada. "(11-9)" es el desempate del set, no otro set. */
export function matchOutcome(score: string): Outcome {
  const clean = score.replace(/\([^)]*\)/g, " ");
  let won = 0;
  let lost = 0;
  for (const m of clean.matchAll(/(\d+)\s*-\s*(\d+)/g)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > b) won++;
    else if (b > a) lost++;
  }
  if (won === lost) return null;
  return won > lost ? "win" : "loss";
}
