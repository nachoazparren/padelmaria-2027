import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteGalleryMedia, listGalleryMedia, reorderGalleryMedia, saveGalleryMedia, type GalleryMedia } from "@/lib/gallery";

type GalleryItem = GalleryMedia & { url: string };

export function MediaGallery() {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<string[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<GalleryItem | null>(null);

  const refresh = useCallback(async () => {
    const stored = await listGalleryMedia();
    const next = stored.map((item) => ({ ...item, url: URL.createObjectURL(item.blob) }));
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current = next.map((item) => item.url);
    setItems(next);
  }, []);

  useEffect(() => {
    void refresh().catch((e: unknown) => setError(e instanceof Error ? e.message : "No se pudo cargar la galería."))
      .finally(() => setLoading(false));
    return () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, [refresh]);

  async function addFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      const existing = await listGalleryMedia();
      if (existing.some((item) => !Number.isFinite(item.sortOrder))) {
        await reorderGalleryMedia(existing.map((item) => item.id));
      }
      const firstOrder = existing.length ? -files.length : 0;
      for (const [index, file] of files.entries()) {
        if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) continue;
        await saveGalleryMedia({
          id: `media-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          name: file.name,
          mimeType: file.type,
          createdAt: new Date().toISOString(),
          sortOrder: firstOrder + index,
          blob: file,
        });
      }
      await refresh();
    } catch (e) {
      await refresh().catch(() => undefined);
      if (e instanceof DOMException && e.name === "QuotaExceededError") {
        setError("No queda espacio de almacenamiento en este dispositivo para guardar más archivos.");
        return;
      }
      setError(e instanceof Error ? e.message : "No se pudieron guardar los archivos. Comprueba el espacio disponible.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length || busy) return;
    const reordered = [...items];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    setBusy(true);
    setError(null);
    try {
      await reorderGalleryMedia(reordered.map((item) => item.id));
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar el orden de la galería.");
    } finally {
      setBusy(false);
    }
  }

  async function removeItem() {
    if (!toDelete) return;
    setBusy(true);
    setError(null);
    try {
      await deleteGalleryMedia(toDelete.id);
      setToDelete(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo borrar el archivo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4" aria-labelledby="gallery-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="gallery-heading" className="text-2xl font-bold uppercase tracking-wide text-primary">Galería</h2>
          <p className="mt-1 text-sm text-muted-foreground">Fotos y vídeos de tus partidos. Se guardan en este dispositivo y navegador.</p>
        </div>
        <input ref={inputRef} type="file" accept="image/*,video/*" multiple className="sr-only" onChange={addFiles} aria-label="Seleccionar fotos y vídeos" />
        <Button className="rounded-full" disabled={busy} onClick={() => inputRef.current?.click()}>
          <ImagePlus className="size-5" /> {busy ? "Guardando…" : "Añadir fotos o vídeos"}
        </Button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {loading ? <p className="py-8 text-center text-sm text-muted-foreground">Cargando galería…</p> : items.length === 0 ? (
        <div className="glass rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
          <ImagePlus className="mx-auto mb-2 size-8 opacity-60" />
          <p>Aún no has añadido fotos ni vídeos.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <li key={item.id} className="group overflow-hidden rounded-2xl border border-border glass shadow-sm">
              <div className="aspect-square bg-black/5">
                {item.mimeType.startsWith("video/") ? (
                  <video src={item.url} controls playsInline preload="metadata" className="size-full object-cover" aria-label={item.name} />
                ) : (
                  <img src={item.url} alt={item.name} loading="lazy" className="size-full object-cover" />
                )}
              </div>
              <div className="flex items-center gap-1 p-2.5">
                <span className="min-w-0 flex-1 truncate text-sm font-medium" title={item.name}>{item.name}</span>
                <Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" aria-label={`Subir ${item.name}`} title="Subir" disabled={busy || index === 0} onClick={() => void moveItem(index, -1)}>
                  <ArrowUp className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" aria-label={`Bajar ${item.name}`} title="Bajar" disabled={busy || index === items.length - 1} onClick={() => void moveItem(index, 1)}>
                  <ArrowDown className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground hover:text-destructive" aria-label={`Borrar ${item.name}`} onClick={() => setToDelete(item)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar este archivo?</AlertDialogTitle>
            <AlertDialogDescription>{toDelete?.name} se eliminará de la galería de este dispositivo.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void removeItem(); }}>Borrar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
