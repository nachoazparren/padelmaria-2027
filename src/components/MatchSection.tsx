import { useState } from "react";
import { Handshake, Medal, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteMatch, saveMatch, useAppState, type Match, type MatchType } from "@/lib/store";
import { matchOutcome } from "@/lib/score";
import { ResultIcon, formatDate } from "./ResultIcon";

type Draft = { id?: string; partner: string; rivals: string; score: string; date: string; phase: string; tournament: string; league: string; withDate: boolean };
const empty: Draft = { partner: "", rivals: "", score: "", date: "", phase: "", tournament: "", league: "", withDate: true };
const icons = { amistoso: Handshake, torneo: Trophy, liga: Medal };

export function MatchSection({ type, title, subtitle }: { type: MatchType; title: string; subtitle: string }) {
  const s = useAppState();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<Match | null>(null);
  const list = s ? s.matches.filter((m) => m.type === type) : [];
  const wins = list.filter((m) => matchOutcome(m.score) === "win").length;
  const Icon = icons[type];

  function openEdit(m: Match) {
    setDraft({ id: m.id, partner: m.partner, rivals: m.rivals, score: m.score, date: m.date ?? "", phase: m.phase ?? "", tournament: m.tournament ?? "", league: m.league ?? "", withDate: !!m.date });
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const m: Parameters<typeof saveMatch>[0] = { type, partner: draft.partner.trim(), rivals: draft.rivals.trim(), score: draft.score.trim() };
    if (draft.id) m.id = draft.id;
    if (draft.withDate && draft.date) m.date = draft.date;
    if (type === "torneo") { m.phase = draft.phase.trim(); m.tournament = draft.tournament.trim(); }
    if (type === "liga") m.league = draft.league.trim();
    saveMatch(m);
    setDraft(null);
  }
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft((d) => (d ? { ...d, [k]: k === "withDate" ? e.target.checked : e.target.value } : d));

  return (
    <div className="space-y-5">
      <section className="grid items-center gap-3 overflow-hidden rounded-3xl border border-border glass p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
        <div aria-hidden className="order-1 mx-auto flex size-52 items-center justify-center rounded-full bg-primary/10 text-primary sm:order-2 sm:size-72">
          <Icon className="size-28 stroke-[1.25] sm:size-36" />
        </div>
        <div className="order-2 min-w-0 sm:order-1">
          <h1 className="text-4xl font-extrabold uppercase leading-none">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle} · {list.length} partidos · {wins} victorias</p>
          <Button onClick={() => setDraft({ ...empty })} className="mt-4 h-11 rounded-full px-4">
            <Plus className="size-5" /> Añadir
          </Button>
        </div>
      </section>

      {!s ? null : list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">Aún no hay partidos.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[...list].reverse().map((m) => (
            <li key={m.id} data-testid="match-card" className="min-w-0 rounded-2xl border border-border glass p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <ResultIcon score={m.score} />
                <div className="min-w-0 flex-1">
                  {(m.tournament || m.league) && (
                    <p className="truncate text-xs font-bold uppercase tracking-wider text-primary">
                      {m.tournament ?? m.league}{m.phase ? ` · ${m.phase}` : ""}
                    </p>
                  )}
                  <p className="font-semibold leading-snug">{m.partner} y yo</p>
                  <p className="text-sm text-muted-foreground">vs {m.rivals}</p>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-display text-2xl font-bold tracking-wide">{m.score}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(m.date)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                <Button variant="outline" size="sm" className="h-9" onClick={() => openEdit(m)}><Pencil className="size-4" /> Editar</Button>
                <Button variant="outline" size="sm" className="h-9 text-destructive" onClick={() => setToDelete(m)}><Trash2 className="size-4" /> Eliminar</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{draft?.id ? "Editar partido" : "Nuevo partido"}</DialogTitle></DialogHeader>
          {draft && (
            <form id="match-form" onSubmit={submit} className="space-y-3">
              <Field label="Mi pareja"><Input required value={draft.partner} onChange={set("partner")} placeholder="Isi" /></Field>
              <Field label="Rivales"><Input required value={draft.rivals} onChange={set("rivals")} placeholder="Cerve y Álex" /></Field>
              <Field label="Resultado (sets de mi pareja primero)"><Input required value={draft.score} onChange={set("score")} placeholder="6-4 7-6 (8-6)" /></Field>
              {type === "torneo" && (<>
                <Field label="Torneo"><Input required value={draft.tournament} onChange={set("tournament")} /></Field>
                <Field label="Fase"><Input required value={draft.phase} onChange={set("phase")} placeholder="Cuartos de final" /></Field>
              </>)}
              {type === "liga" && <Field label="Liga"><Input required value={draft.league} onChange={set("league")} /></Field>}
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={draft.withDate} onChange={set("withDate")} className="size-4 accent-primary" /> Añadir fecha
              </label>
              {draft.withDate && <Field label="Fecha"><Input type="date" required value={draft.date} onChange={set("date")} /></Field>}
              {draft.score && matchOutcome(draft.score) === null && (
                <p className="text-xs text-muted-foreground">No se puede saber quién ganó con este marcador.</p>
              )}
            </form>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDraft(null)}>Cancelar</Button>
            <Button type="submit" form="match-form">Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este partido?</AlertDialogTitle>
            <AlertDialogDescription>{toDelete && `${toDelete.partner} y yo vs ${toDelete.rivals} — ${toDelete.score}`}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (toDelete) deleteMatch(toDelete.id); setToDelete(null); }}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <Label className="grid gap-1.5">{label}{children}</Label>;
}
