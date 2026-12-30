import { useEffect, useState } from "react";
import { SEED_MATCHES } from "./seed";

export type MatchType = "amistoso" | "torneo" | "liga";
export interface Match {
  id: string;
  type: MatchType;
  partner: string;
  rivals: string;
  score: string;
  date?: string; // YYYY-MM-DD
  phase?: string;
  tournament?: string;
  league?: string;
  /** Marca de "añadido o fechado más recientemente". */
  touchedAt: number;
}
export interface State {
  matches: Match[];
  training: Record<string, number>;
  trainingCategories?: { name: string; items: string[] }[];
  events?: CalEvent[];
  /** Eventos repetidos que la persona configura o elimina por fecha. */
  recurring?: Record<string, CalEvent | null>;
}
export interface CalEvent {
  id: string;
  date: string; // YYYY-MM-DD
  concept: string;
  time: string;
  place: string;
}

const KEY = "padel-regalo:v1";
export const MAX_SESSIONS = 20;
export const DEFAULT_TRAINING_CATEGORIES = [
  { name: "Ataque", items: ["Volea de derecha", "Volea de revés", "Smash", "Bandeja", "Víbora"] },
  { name: "Defensa", items: ["Drive", "Revés", "Botepronto", "Bloqueo", "Bajada de pared"] },
];
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      state = JSON.parse(raw) as State;
      return state;
    }
  } catch {
    /* datos corruptos: se reinicia */
  }
  // Primera apertura: la app de regalo empieza sin partidos.
  state = { matches: SEED_MATCHES, training: {} };
  persist();
  return state;
}
function persist() {
  if (state) localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
function update(fn: (s: State) => State) {
  state = fn(load());
  persist();
}

export function useAppState(): State | null {
  const [s, setS] = useState<State | null>(null);
  useEffect(() => {
    setS(load());
    const l = () => setS(state);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return s;
}

export function clampSessions(n: number) {
  return Math.max(0, Math.min(MAX_SESSIONS, n));
}
export function changeSessions(concept: string, delta: number) {
  update((s) => ({
    ...s,
    training: { ...s.training, [concept]: clampSessions((s.training[concept] ?? 0) + delta) },
  }));
}
export function saveTrainingConcept(category: string, original: string | null, name: string) {
  const cleaned = name.trim();
  if (!cleaned) return false;
  const current = load().trainingCategories ?? DEFAULT_TRAINING_CATEGORIES;
  if (current.some((c) => c.items.some((item) => item.toLocaleLowerCase() === cleaned.toLocaleLowerCase() && item !== original))) return false;
  update((s) => {
    const categories = (s.trainingCategories ?? DEFAULT_TRAINING_CATEGORIES).map((c) =>
      c.name === category ? { ...c, items: original ? c.items.map((item) => item === original ? cleaned : item) : [...c.items, cleaned] } : c,
    );
    const training = { ...s.training };
    if (original && original !== cleaned) {
      training[cleaned] = training[original] ?? 0;
      delete training[original];
    }
    return { ...s, trainingCategories: categories, training };
  });
  return true;
}
export function deleteTrainingConcept(category: string, concept: string) {
  update((s) => {
    const training = { ...s.training };
    delete training[concept];
    return {
      ...s,
      training,
      trainingCategories: (s.trainingCategories ?? DEFAULT_TRAINING_CATEGORIES).map((c) =>
        c.name === category ? { ...c, items: c.items.filter((item) => item !== concept) } : c,
      ),
    };
  });
}
export function saveMatch(m: Omit<Match, "id" | "touchedAt"> & { id?: string }) {
  update((s) => {
    const prev = m.id ? s.matches.find((x) => x.id === m.id) : undefined;
    if (prev) {
      const dated = !!m.date && m.date !== prev.date;
      const next: Match = { ...prev, ...m, id: prev.id, touchedAt: dated ? Date.now() : prev.touchedAt };
      if (!m.date) delete next.date;
      return { ...s, matches: s.matches.map((x) => (x.id === prev.id ? next : x)) };
    }
    const created: Match = { ...m, id: `m-${Date.now()}`, touchedAt: Date.now() };
    return { ...s, matches: [...s.matches, created] };
  });
}
export function deleteMatch(id: string) {
  update((s) => ({ ...s, matches: s.matches.filter((x) => x.id !== id) }));
}
export function latestMatch(matches: Match[]) {
  return matches.reduce<Match | undefined>((a, b) => (!a || b.touchedAt > a.touchedAt ? b : a), undefined);
}

export function saveEvent(e: CalEvent) {
  update((s) => {
    if (e.id.startsWith("rec-")) return { ...s, recurring: { ...s.recurring, [e.id.slice(4)]: e } };
    const list = s.events ?? [];
    const exists = list.some((x) => x.id === e.id);
    return { ...s, events: exists ? list.map((x) => (x.id === e.id ? e : x)) : [...list, e] };
  });
}
export function deleteEvent(id: string) {
  update((s) =>
    id.startsWith("rec-")
      ? { ...s, recurring: { ...s.recurring, [id.slice(4)]: null } }
      : { ...s, events: (s.events ?? []).filter((x) => x.id !== id) },
  );
}
