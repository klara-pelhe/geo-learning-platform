import { StatusMessage } from "./ui";

export function EmailCodeForm({ mode, next, status, pendingEmail, send, verify }: {
  mode: "admin" | "mentor" | "candidate";
  next: string;
  status?: string;
  pendingEmail?: string;
  send: (form: FormData) => Promise<void>;
  verify: (form: FormData) => Promise<void>;
}) {
  const copy = {
    admin: ["Super admin sign-in", "Use the email address configured for the platform owner."],
    mentor: ["Mentor access", "Verify your email to apply or return to your mentor dashboard."],
    candidate: ["Verify your email", "Use the email address that received the invitation. We’ll send you a one-time code."],
  };
  const [title, instructions] = copy[mode];
  const showCode = pendingEmail && (status === "check-email" || status === "invalid-code" || status === "expired-link");
  return (
    <section className="assessment-card assessment-stack assessment-narrow">
      <h1>{title}</h1>
      <p>{instructions}</p>
      <StatusMessage status={status} />
      {showCode ? (
        <form action={verify} className="assessment-stack">
          <label>Email code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
          </label>
          <button className="assessment-button">Verify code</button>
        </form>
      ) : null}
      <form action={send} className="assessment-stack">
        <input type="hidden" name="next" value={next} />
        <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={pendingEmail} maxLength={254} required /></label>
        <button className={showCode ? "assessment-button secondary" : "assessment-button"}>
          {showCode ? "Send a new code" : "Email me a code"}
        </button>
      </form>
    </section>
  );
}
