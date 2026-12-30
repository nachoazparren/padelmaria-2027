import { Check, Skull } from "lucide-react";
import { matchOutcome } from "@/lib/score";

export function ResultIcon({ score, className = "size-5" }: { score: string; className?: string }) {
  const o = matchOutcome(score);
  if (o === "win")
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-win p-1 text-primary-foreground" title="Victoria">
        <Check className={className} strokeWidth={3} aria-label="Victoria" />
      </span>
    );
  if (o === "loss")
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-loss p-1 text-primary-foreground" title="Derrota">
        <Skull className={className} aria-label="Derrota" />
      </span>
    );
  return null;
}

export function formatDate(d?: string) {
  if (!d) return "Sin fecha";
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}
