import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Dumbbell, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { changeSessions, DEFAULT_TRAINING_CATEGORIES, deleteTrainingConcept, MAX_SESSIONS, saveTrainingConcept, useAppState } from "@/lib/store";

export const Route = createFileRoute("/entrenamientos")({
  head: () => ({ meta: [{ title: "Entrenamientos · PadelMaría 2027" }, { name: "description", content: "Sesiones de entrenamiento por golpe." }, { property: "og:title", content: "Entrenamientos · PadelMaría 2027" }, { property: "og:description", content: "Sesiones de entrenamiento por golpe." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Entrenamientos,
});

function Entrenamientos() {
  const s = useAppState();
  const categories = s?.trainingCategories ?? DEFAULT_TRAINING_CATEGORIES;
  const [dialog, setDialog] = useState<{ category: string; original: string | null } | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function openEditor(category: string, original: string | null) {
    setDialog({ category, original });
    setName(original ?? "");
    setError("");
  }

  function save() {
    if (!dialog) return;
    if (!saveTrainingConcept(dialog.category, dialog.original, name)) {
      setError(name.trim() ? "Ya existe un concepto con ese nombre." : "Escribe un nombre para el concepto.");
      return;
    }
    setDialog(null);
  }

  return (
    <div className="space-y-6">
      <section className="grid items-center gap-4 overflow-hidden rounded-3xl border border-border glass p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
        <div className="order-2 sm:order-1">
          <h1 className="text-4xl font-extrabold uppercase leading-none">Entrenamientos</h1>
          <p className="mt-2 text-muted-foreground">Suma una pelota por cada sesión. Máximo {MAX_SESSIONS} por golpe.</p>
        </div>
        <div aria-hidden className="order-1 mx-auto flex size-64 items-center justify-center rounded-full bg-primary/10 text-primary sm:order-2 sm:size-72">
          <Dumbbell className="size-32 stroke-[1.25] sm:size-40" />
        </div>
      </section>
      {categories.map((c) => (
        <section key={c.name} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold uppercase tracking-wide text-primary">{c.name}</h2>
            <Button variant="outline" size="sm" onClick={() => openEditor(c.name, null)}><Plus /> Añadir concepto</Button>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {c.items.map((it) => {
              const n = s?.training[it] ?? 0;
              return (
                <li key={it} data-testid={`concept-${it}`} className="rounded-2xl border border-border glass p-4 shadow-sm">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-xl font-bold">{it}</h3>
                      <p className="text-sm text-muted-foreground"><span data-testid="count" className="font-semibold text-foreground">{n}</span> / {MAX_SESSIONS} sesiones</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button variant="outline" size="icon" className="size-11 rounded-full" aria-label={`Restar sesión de ${it}`} disabled={!s || n <= 0} onClick={() => changeSessions(it, -1)}><Minus /></Button>
                      <Button size="icon" className="size-11 rounded-full" aria-label={`Sumar sesión de ${it}`} disabled={!s || n >= MAX_SESSIONS} onClick={() => changeSessions(it, 1)}><Plus /></Button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-10 gap-1.5" aria-hidden>
                    {Array.from({ length: MAX_SESSIONS }, (_, i) => <span key={i} className={`aspect-square rounded-full transition-all duration-200 ${i < n ? "tennis-ball scale-100" : "scale-75 bg-muted"}`} />)}
                  </div>
                  <div className="mt-3 flex justify-end gap-1">
                    <Button variant="ghost" size="sm" aria-label={`Editar ${it}`} onClick={() => openEditor(c.name, it)}><Pencil /> Editar</Button>
                    <Button variant="ghost" size="sm" aria-label={`Eliminar ${it}`} onClick={() => { if (window.confirm(`¿Eliminar “${it}” y su valoración?`)) deleteTrainingConcept(c.name, it); }}><Trash2 /> Eliminar</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <Dialog open={!!dialog} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog?.original ? "Editar concepto" : "Añadir concepto"}</DialogTitle>
            <DialogDescription>En {dialog?.category}. El nombre debe ser único.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => { event.preventDefault(); save(); }}>
            <Input autoFocus maxLength={60} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} placeholder="Ej.: Volea de derecha" aria-label="Nombre del concepto" />
            {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
            <DialogFooter className="mt-4"><Button type="submit">Guardar</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
