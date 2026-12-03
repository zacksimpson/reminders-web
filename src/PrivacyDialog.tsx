import { useEffect } from "react";
import { PrivacyText } from "./PrivacyText";

const styles = {
  backdrop: {
    position: "fixed" as const,
    inset: 0,
    background: "rgba(0, 0, 0, 0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    zIndex: 100,
  },
  box: {
    border: "1px solid #fff",
    background: "#000",
    padding: "30px 37px",
    maxWidth: 420,
    width: "100%",
    maxHeight: "100%",
    overflowY: "auto" as const,
  },
  title: { fontSize: 23, marginBottom: 20 },
  closeAction: { fontSize: 20, fontWeight: 400, letterSpacing: "0.15em" },
};

export function PrivacyDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.box} onClick={(e) => e.stopPropagation()}>
        <div style={styles.title}>Privacy</div>
        <PrivacyText />
        <button type="button" style={styles.closeAction} onClick={onClose}>
          UNDERSTOOD
        </button>
      </div>
    </div>
  );
}
