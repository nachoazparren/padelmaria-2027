import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaGallery } from "@/components/MediaGallery";
import { eventsOn, iso, parseIso } from "@/lib/calendar";
import { deleteEvent, saveEvent, useAppState, type CalEvent } from "@/lib/store";

export const Route = createFileRoute("/calendario")({
  head: () => ({ meta: [{ title: "Calendario · PadelMaría 2027" }, { name: "description", content: "Partidos y entrenamientos pendientes." }, { property: "og:title", content: "Calendario · PadelMaría 2027" }, { property: "og:description", content: "Partidos y entrenamientos pendientes." }] }),
  component: Calendario,
});

type View = "year" | "month" | "week";
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DOW = ["L", "M", "X", "J", "V", "S", "D"];
const DOW_LONG = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const add = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const monday = (d: Date) => add(d, -((d.getDay() + 6) % 7));
function monthCells(y: number, m: number) {
  const first = new Date(y, m, 1);
  const start = monday(first);
  const n = Math.ceil(((first.getDay() + 6) % 7 + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  return Array.from({ length: n }, (_, i) => add(start, i));
}

function Calendario() {
  const s = useAppState();
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(() => new Date());
  const [day, setDay] = useState<string | null>(null);
  const today = iso(new Date());
  const get = (d: string) => (s ? eventsOn(d, s.events ?? [], s.recurring ?? {}) : []);

  const move = (dir: number) =>
    setCursor((c) => (view === "year" ? new Date(c.getFullYear() + dir, c.getMonth(), 1) : view === "month" ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : add(c, 7 * dir)));
  const wk = monday(cursor);
  const title = view === "year" ? `${cursor.getFullYear()}` : view === "month" ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}` : `${wk.getDate()} ${MONTHS[wk.getMonth()]?.slice(0, 3)} – ${add(wk, 6).getDate()} ${MONTHS[add(wk, 6).getMonth()]?.slice(0, 3)}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-4xl font-extrabold uppercase leading-none">Calendario</h1>
        <p className="mt-2 text-muted-foreground">Pulsa un día para apuntar partidos o entrenamientos.</p>
      </div>
      <Tabs value={view} onValueChange={(v) => setView(v as View)}>
        <TabsList className="glass grid h-11 w-full grid-cols-3 rounded-full p-1">
          <TabsTrigger value="year" className="rounded-full">Año</TabsTrigger>
          <TabsTrigger value="month" className="rounded-full">Mes</TabsTrigger>
          <TabsTrigger value="week" className="rounded-full">Semana</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <Button variant="outline" size="icon" className="rounded-full" aria-label="Anterior" onClick={() => move(-1)}><ChevronLeft /></Button>
        <button className="truncate font-display text-2xl font-bold uppercase" onClick={() => setCursor(new Date())}>{title}</button>
        <Button variant="outline" size="icon" className="rounded-full" aria-label="Siguiente" onClick={() => move(1)}><ChevronRight /></Button>
      </div>

      {view === "year" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {MONTHS.map((name, m) => (
            <div key={name} className="glass rounded-2xl border border-border p-3">
              <button className="mb-1 font-display text-lg font-bold uppercase text-primary" onClick={() => { setCursor(new Date(cursor.getFullYear(), m, 1)); setView("month"); }}>{name}</button>
              <div className="grid grid-cols-7 text-center text-[10px]">
                {monthCells(cursor.getFullYear(), m).map((d) => {
                  const k = iso(d);
                  const has = d.getMonth() === m && get(k).length > 0;
                  return (
                    <button key={k} onClick={() => setDay(k)} className={`aspect-square rounded-full ${d.getMonth() !== m ? "invisible" : ""} ${k === today ? "bg-primary text-primary-foreground" : has ? "tennis-ball font-bold text-accent-foreground" : ""}`}>{d.getDate()}</button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "month" && (
        <div className="glass overflow-hidden rounded-3xl border border-border">
          <div className="grid grid-cols-7 border-b border-border text-center text-xs font-bold text-muted-foreground">
            {DOW.map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {monthCells(cursor.getFullYear(), cursor.getMonth()).map((d) => {
              const k = iso(d);
              const ev = get(k);
              return (
                <button key={k} data-testid={`day-${k}`} onClick={() => setDay(k)} className={`flex min-h-16 flex-col items-stretch gap-0.5 border-b border-r border-border p-1 text-left transition-colors hover:bg-muted sm:min-h-24 ${d.getMonth() !== cursor.getMonth() ? "opacity-40" : ""}`}>
                  <span className={`flex size-6 items-center justify-center self-start rounded-full text-xs font-semibold ${k === today ? "bg-primary text-primary-foreground" : ""}`}>{d.getDate()}</span>
                  {ev.length > 0 && (
                    <span className="flex flex-1 items-center justify-center gap-0.5" aria-label={`${ev.length} evento(s)`}>
                      {ev.slice(0, 3).map((e) => <span key={e.id} className="tennis-ball size-3.5 rounded-full sm:size-5" />)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "week" && (
        <ul className="space-y-2">
          {Array.from({ length: 7 }, (_, i) => add(wk, i)).map((d, i) => {
            const k = iso(d);
            const ev = get(k);
            return (
              <li key={k}>
                <button onClick={() => setDay(k)} className={`glass grid w-full grid-cols-[3.5rem_minmax(0,1fr)] gap-3 rounded-2xl border p-3 text-left transition-colors hover:border-primary ${k === today ? "border-primary" : "border-border"}`}>
                  <span className="text-center">
                    <span className="block text-xs font-bold uppercase text-muted-foreground">{DOW_LONG[i]?.slice(0, 3)}</span>
                    <span className="font-display text-3xl font-extrabold leading-none">{d.getDate()}</span>
                  </span>
                  <span className="min-w-0 space-y-1 self-center">
                    {ev.length === 0 ? <span className="text-sm text-muted-foreground">Libre</span> : ev.map((e) => <EventLine key={e.id} e={e} />)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <MediaGallery />
      <DayDialog date={day} events={day ? get(day) : []} onClose={() => setDay(null)} />
    </div>
  );
}

function EventLine({ e }: { e: CalEvent }) {
  return (
    <span className="block min-w-0">
      <span className="block truncate font-semibold"><span className="text-primary">{e.time}</span> · {e.concept}</span>
      {e.place && <span className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" />{e.place}</span>}
    </span>
  );
}

function DayDialog({ date, events, onClose }: { date: string | null; events: CalEvent[]; onClose: () => void }) {
  const [editing, setEditing] = useState<CalEvent | null>(null);
  const d = date ? parseIso(date) : null;
  const close = () => { setEditing(null); onClose(); };
  return (
    <Dialog open={!!date} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl uppercase">{d ? `${DOW_LONG[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MONTHS[d.getMonth()]?.toLowerCase()}` : ""}</DialogTitle>
        </DialogHeader>
        {editing ? (
          <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); if (editing.concept.trim()) { saveEvent(editing); setEditing(null); } }}>
            <div className="space-y-1"><Label htmlFor="c">Evento</Label><Input id="c" required value={editing.concept} placeholder="Partido, entrenamiento…" onChange={(e) => setEditing({ ...editing, concept: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label htmlFor="h">Hora</Label><Input id="h" type="time" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="l">Lugar</Label><Input id="l" value={editing.place} onChange={(e) => setEditing({ ...editing, place: e.target.value })} /></div>
            </div>
            <div className="flex gap-2"><Button type="button" variant="outline" className="flex-1" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" className="flex-1">Guardar</Button></div>
          </form>
        ) : (
          <div className="space-y-3">
            {events.length === 0 && <p className="text-muted-foreground">Nada apuntado este día.</p>}
            {events.map((e) => (
              <div key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-border bg-muted/50 p-3">
                <button className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-left text-sm" onClick={() => setEditing(e)}>
                  <span className="tennis-ball row-span-3 mt-1 size-5 rounded-full" aria-hidden />
                  <span className="truncate"><span className="text-muted-foreground">Evento: </span><b>{e.concept}</b></span>
                  <span><span className="text-muted-foreground">Hora: </span>{e.time || "—"}</span>
                  <span className="truncate"><span className="text-muted-foreground">Lugar: </span>{e.place || "—"}</span>
                </button>
                <Button variant="ghost" size="icon" aria-label={`Borrar ${e.concept}`} onClick={() => deleteEvent(e.id)}><Trash2 /></Button>
              </div>
            ))}
            <Button className="w-full rounded-full" onClick={() => date && setEditing({ id: `e-${Date.now()}`, date, concept: "", time: "", place: "" })}><Plus /> Añadir</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
