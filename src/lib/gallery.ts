export interface GalleryMedia {
  id: string;
  name: string;
  mimeType: string;
  createdAt: string;
  sortOrder?: number;
  blob: Blob;
}

const DB_NAME = "padel-regalo-gallery";
const DB_VERSION = 1;
const STORE = "media";

function openGalleryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Este navegador no permite guardar la galería."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("No se pudo abrir la galería."));
    request.onblocked = () => reject(new Error("Cierra otras pestañas de la app y vuelve a intentarlo."));
  });
}

export async function listGalleryMedia(): Promise<GalleryMedia[]> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).getAll() as IDBRequest<GalleryMedia[]>;
    request.onsuccess = () => resolve(request.result.sort((a, b) => {
      if (Number.isFinite(a.sortOrder) && Number.isFinite(b.sortOrder)) return a.sortOrder! - b.sortOrder!;
      return b.createdAt.localeCompare(a.createdAt);
    }));
    request.onerror = () => reject(request.error ?? new Error("No se pudo leer la galería."));
    transaction.oncomplete = () => db.close();
    transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error("No se pudo leer la galería.")); };
  });
}

export async function saveGalleryMedia(media: GalleryMedia): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(media);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error("No se pudo guardar el archivo.")); };
    transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("No se pudo guardar el archivo.")); };
  });
}

export async function reorderGalleryMedia(ids: string[]): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    const store = transaction.objectStore(STORE);
    ids.forEach((id, sortOrder) => {
      const request = store.get(id) as IDBRequest<GalleryMedia | undefined>;
      request.onsuccess = () => {
        if (request.result) store.put({ ...request.result, sortOrder });
      };
    });
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error("No se pudo guardar el orden de la galería.")); };
    transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("No se pudo guardar el orden de la galería.")); };
  });
}

export async function deleteGalleryMedia(id: string): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).delete(id);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error("No se pudo borrar el archivo.")); };
    transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("No se pudo borrar el archivo.")); };
  });
}
