import { useState, useCallback, useTransition, useMemo } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import useFetch from "./hooks/useFetch";
import NoteItem from "./components/NoteItem";
import "./App.css";

const SYNC_ENDPOINT = "https://jsonplaceholder.typicode.com/posts";

function createNote(text) {
  return {
    id: crypto.randomUUID(),
    text,
    updatedAt: Date.now(),
    synced: false,
  };
}

export default function App() {
  const [notes, setNotes] = useLocalStorage("catatan:list", []);
  const [draft, setDraft] = useState("");

  const [isPending, startTransition] = useTransition();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const { error: syncError, refetch: sendToServer } = useFetch(SYNC_ENDPOINT, {}, false);

  const unsyncedCount = useMemo(() => notes.filter((n) => !n.synced).length, [notes]);

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = draft.trim();
      if (!trimmed) return;
      setNotes((prev) => [createNote(trimmed), ...prev]);
      setDraft("");
    },
    [draft, setNotes]
  );

  const handleUpdate = useCallback(
    (id, text) => {
      startTransition(() => {
        setNotes((prev) =>
          prev.map((n) => (n.id === id ? { ...n, text, updatedAt: Date.now(), synced: false } : n))
        );
      });
    },
    [setNotes]
  );

  const handleDelete = useCallback(
    (id) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    },
    [setNotes]
  );

  async function handleSync() {
    if (notes.length === 0) return;
    setIsSyncing(true);
    try {
      await sendToServer({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      startTransition(() => {
        setNotes((prev) => prev.map((n) => ({ ...n, synced: true })));
        setLastSync(new Date());
      });
    } catch {
      // pesan error sudah otomatis tersimpan di syncError lewat useFetch
    } finally {
      setIsSyncing(false);
    }
  }

  const busy = isPending || isSyncing;

  return (
    <div className="page">
      <div className="felt" />
      <main className="board">
        <header className="board__header">
          <p className="eyebrow">Papan Catatan</p>
          <h1 className="title">Catatan Online</h1>

          <div className="sync-bar">
            <button
              className="sync-button"
              onClick={handleSync}
              disabled={busy || notes.length === 0}
            >
              <span className={`sync-dot ${busy ? "sync-dot--active" : ""}`} />
              {busy ? "Menyinkronkan…" : `Sinkronkan (${unsyncedCount} belum sinkron)`}
            </button>
            {lastSync && (
              <span className="sync-time">
                Terakhir: {lastSync.toLocaleTimeString("id-ID")}
              </span>
            )}
            {syncError && <span className="sync-error">⚠ Gagal sinkron ke server.</span>}
          </div>
        </header>

        <form className="add-form" onSubmit={handleAdd}>
          <input
            className="add-form__input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis catatan baru, lalu tekan Tambah…"
          />
          <button className="add-form__button" type="submit">
            + Tambah
          </button>
        </form>

        {notes.length === 0 ? (
          <p className="empty">Belum ada catatan. Tulis satu di atas ✍️</p>
        ) : (
          <ul className="notes">
            {notes.map((note) => (
              <NoteItem key={note.id} note={note} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}