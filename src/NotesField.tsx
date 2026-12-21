import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NOTES_MAX_LENGTH } from "./lib/models";
import { autoResizeTextarea } from "./lib/textareaCaret";

const styles = {
  header: { fontSize: 15, marginTop: 24, marginBottom: 11 },
  input: {
    fontSize: 19,
    lineHeight: "26px",
    width: "100%",
    padding: 0,
    resize: "none" as const,
    overflow: "hidden" as const,
    display: "block",
  },
  count: { fontSize: 15, marginTop: 6, textAlign: "right" as const },
};

export function NotesField({ value, onSave }: { value: string; onSave: (notes: string) => void }) {
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => setDraft(value), [value]);

  useLayoutEffect(() => {
    if (ref.current) autoResizeTextarea(ref.current);
  }, [draft]);

  // saved on blur, not per keystroke, to keep writes down
  function save() {
    const trimmed = draft.trimEnd();
    if (trimmed !== value) onSave(trimmed);
  }

  // blur doesn't fire if the pane closes while typing, so save on unmount too
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => () => saveRef.current(), []);

  return (
    <>
      <div style={styles.header}>Details</div>
      <textarea
        ref={ref}
        rows={1}
        style={styles.input}
        aria-label="Details"
        placeholder="Add details"
        maxLength={NOTES_MAX_LENGTH}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
      />
      {draft.length >= NOTES_MAX_LENGTH - 200 && (
        <div style={styles.count}>
          {draft.length} / {NOTES_MAX_LENGTH}
        </div>
      )}
    </>
  );
}
