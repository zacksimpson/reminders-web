const styles = {
  message: { fontSize: 16, lineHeight: 1.6, marginBottom: 30, textWrap: "pretty" as const },
  link: { color: "#fff", textDecoration: "underline", textUnderlineOffset: 3 },
};

// shared by the pop-up and the /privacy page
export function PrivacyText() {
  return (
    <>
      <div style={styles.message}>
        Your account and reminders are stored on Firebase servers so they can sync between your devices. Other users
        can't see them. They aren't read, sold, or used for ads.
      </div>
      <div style={styles.message}>
        Reminders Web is{" "}
        <a
          href="https://github.com/zacksimpson/reminders-web"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.link}
        >
          open source
        </a>
        , so you can see how it works. You can delete your account and reminders at any time.
      </div>
    </>
  );
}
