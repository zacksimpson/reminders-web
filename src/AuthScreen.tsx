import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { type FormEvent, useState } from "react";
import { auth } from "./firebase";
import { PrivacyDialog } from "./PrivacyDialog";
import { useLayoutTier } from "./useLayoutTier";

const styles = {
  page: {
    minHeight: "100%",
    display: "flex",
    flexDirection: "column" as const,
    maxWidth: 560,
  },
  title: {
    fontSize: 32,
    margin: "0 0 26px",
    fontWeight: 400,
  },
  label: {
    fontSize: 15,
    marginBottom: 4,
  },
  field: {
    marginBottom: 26,
  },
  input: {
    width: "100%",
    fontSize: 23,
    paddingBottom: 8,
    borderBottom: "2px solid #fff",
  },
  action: {
    fontSize: 20,
    fontWeight: 400,
    letterSpacing: "0.15em",
    textAlign: "left" as const,
  },
  link: {
    textDecoration: "underline",
    textUnderlineOffset: 3,
  },
  links: {
    fontSize: 16,
    lineHeight: 1.6,
    marginTop: 34,
  },
  status: {
    fontSize: 16,
    lineHeight: 1.6,
    marginTop: -10,
    marginBottom: 26,
  },
  error: {
    fontSize: 16,
    lineHeight: 1.6,
    marginTop: -10,
    marginBottom: 26,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "8px 20px",
    fontSize: 15,
    color: "#888",
  },
  footerLink: {
    color: "inherit",
    textDecoration: "underline",
    textUnderlineOffset: 3,
  },
};

export function AuthScreen() {
  const tier = useLayoutTier();
  const outerPadding = tier === "mobile" ? "30px 24px" : "56px 60px";
  const centered = tier !== "mobile";
  const [mode, setMode] = useState<"signIn" | "signUp" | "forgotPassword">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  function switchMode(next: "signIn" | "signUp" | "forgotPassword") {
    setMode(next);
    setError(null);
    setStatus(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setStatus(null);
    setBusy(true);
    try {
      if (mode === "signIn") {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (mode === "signUp") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // This screen unmounts the moment the account is created (auth
          // state flips before we can show anything here), so a failure here
          // has to be handed off for the verify screen to surface instead.
          sessionStorage.setItem("verificationEmailFailed", "1");
        }
      } else {
        await sendPasswordResetEmail(auth, email);
        setStatus("Password reset email sent.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "signIn" ? "Sign in" : mode === "signUp" ? "Create account" : "Reset password";
  const actionLabel =
    mode === "signIn" ? "SIGN IN" : mode === "signUp" ? "CREATE ACCOUNT" : "SEND RESET EMAIL";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: centered ? "center" : "stretch",
      }}
    >
      <form
        style={{
          ...styles.page,
          padding: outerPadding,
          width: centered ? styles.page.maxWidth : "100%",
          margin: centered ? "auto 0" : 0,
        }}
        onSubmit={handleSubmit}
      >
        <div style={styles.title}>{title}</div>

        <div style={styles.field}>
          <div style={styles.label}>Email</div>
          <input
            style={styles.input}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {mode !== "forgotPassword" && (
          <div style={styles.field}>
            <div style={styles.label}>Password</div>
            <input
              style={styles.input}
              type="password"
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        )}

        {status && <div style={styles.status}>{status}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.action} type="submit" disabled={busy}>
          {actionLabel}
        </button>

        <div style={styles.links}>
          {mode === "signIn" && (
            <div style={{ marginBottom: 8 }}>
              <button
                type="button"
                style={{ ...styles.link, fontSize: "inherit" }}
                onClick={() => switchMode("forgotPassword")}
              >
                Forgot password
              </button>
            </div>
          )}
          {mode === "signIn" && (
            <button
              type="button"
              style={{ ...styles.link, fontSize: "inherit" }}
              onClick={() => switchMode("signUp")}
            >
              Create account
            </button>
          )}
          {mode === "signUp" && (
            <button
              type="button"
              style={{ ...styles.link, fontSize: "inherit" }}
              onClick={() => switchMode("signIn")}
            >
              Sign in
            </button>
          )}
          {mode === "forgotPassword" && (
            <button
              type="button"
              style={{ ...styles.link, fontSize: "inherit" }}
              onClick={() => switchMode("signIn")}
            >
              Back to sign in
            </button>
          )}
        </div>
      </form>

      <footer
        style={{
          ...styles.footer,
          width: centered ? styles.page.maxWidth : "100%",
          marginTop: centered ? 0 : "auto",
          padding: centered ? "24px 60px" : "24px",
        }}
      >
        <span>Reminders Web is open source.</span>
        <span style={{ display: "flex", gap: 20 }}>
          <button type="button" style={{ ...styles.footerLink, fontSize: "inherit" }} onClick={() => setShowPrivacy(true)}>
            Privacy
          </button>
          <a
            href="https://github.com/zacksimpson/reminders-web"
            target="_blank"
            rel="noopener noreferrer"
            style={styles.footerLink}
          >
            GitHub
          </a>
        </span>
      </footer>

      {showPrivacy && <PrivacyDialog onClose={() => setShowPrivacy(false)} />}
    </div>
  );
}
