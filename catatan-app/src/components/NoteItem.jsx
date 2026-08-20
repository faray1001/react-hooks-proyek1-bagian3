import { memo, useState, useEffect } from "react";
import useDebounce from "../hooks/useDebounce";
import { hashString } from "../utils/hash";

const COLOR_VARIANTS = ["yellow", "pink", "blue"];

function NoteItem({ note, onUpdate, onDelete }) {
  const [text, setText] = useState(note.text);
  const debouncedText = useDebounce(text, 500);

  useEffect(() => {
    if (debouncedText !== note.text) {
      onUpdate(note.id, debouncedText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedText]);

  const hash = hashString(note.id);
  const color = COLOR_VARIANTS[hash % COLOR_VARIANTS.length];
  const rotate = (hash % 2 === 0 ? 1 : -1) * ((hash % 4) + 1);

  return (
    <li className={`note note--${color}`} style={{ "--rotate": `${rotate}deg` }}>
      <span className="note__pin" aria-hidden="true" />
      <textarea
        className="note__textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="Tulis sesuatu…"
      />
      <div className="note__footer">
        <span className="note__meta">
          {note.synced ? "✅ Tersinkron" : "○ Belum sinkron"} ·{" "}
          {new Date(note.updatedAt).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <button className="note__delete" onClick={() => onDelete(note.id)}>
          Hapus
        </button>
      </div>
    </li>
  );
}

export default memo(NoteItem);