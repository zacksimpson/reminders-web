import { PrivacyText } from "./PrivacyText";
import { useLayoutTier } from "./useLayoutTier";

const styles = {
  page: { maxWidth: 560 },
  title: { fontSize: 32, margin: "0 0 26px", fontWeight: 400 },
  link: { color: "#fff", fontSize: 16, textDecoration: "underline", textUnderlineOffset: 3 },
};

export function PrivacyScreen() {
  const tier = useLayoutTier();
  const outerPadding = tier === "mobile" ? "30px 24px" : "56px 60px";
  const centered = tier !== "mobile";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: centered ? "center" : "flex-start",
        justifyContent: centered ? "center" : "flex-start",
      }}
    >
      <div style={{ ...styles.page, padding: outerPadding }}>
        <h1 style={styles.title}>Privacy</h1>
        <PrivacyText />
        <a href="/" style={styles.link}>
          Back
        </a>
      </div>
    </div>
  );
}
