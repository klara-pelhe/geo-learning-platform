import { retryAdminNotification, retryNotification, signOut, signOutAdmin } from "./actions";
import { questionRequestLimit } from "@/lib/assessments/shared";

const messages: Record<string, string> = {
  "check-email": "Check your email for a one-time code. Enter it below.",
  "invalid-email": "Enter a valid email address.",
  "invalid-invite": "This invitation is unavailable for that email address.",
  "sign-in-failed": "We couldn’t send your sign-in code. Wait a moment and try again.",
  "admin-access-denied": "Your email was rejected because you don’t have admin access.",
  "google-sign-in-failed": "Google sign-in couldn’t be completed. Please try again.",
  "expired-link": "That sign-in link has expired or was already used. Request a new code.",
  "invalid-code": "That code is invalid or has expired. Try again or request a new one.",
  "request-code": "Request a new sign-in code.",
  "invalid-application": "Enter a short application of up to 1,200 characters.",
  "application-sent": "Your mentor application is ready for review.",
  denied: "Your account doesn’t have access to that page.",
  "invalid-mentor": "Check the mentor email address and try again.",
  "mentor-updated": "Mentor access updated.",
  "invalid-assessment": "Enter a title and select between 1 and 30 questions from the same assessment type.",
  "assessment-created": "Assessment saved. You can now invite a candidate.",
  "assessment-updated": "Assessment updated. Future invitations will use your changes.",
  "assessment-saved-with-requests": "Assessment saved and question requests sent for super-admin review.",
  "assessment-unavailable": "This assessment is unavailable.",
  "assessment-stale": "This assessment has changed. Reopen it from Saved assessments to load the latest version.",
  "invalid-request": "Use up to 2,000 characters for each question request.",
  "request-limit": `Each assessment can have up to ${questionRequestLimit} question requests.`,
  "questions-unavailable": "One or more selected questions are no longer available. Choose from the current question bank.",
  "invalid-question": "Check the required fields. Quiz answers must be distinct, and the source must use an HTTP or HTTPS URL.",
  "question-stale": "This question changed while you were viewing it. Check the latest version and try again.",
  "question-saved": "Question published.",
  "question-removed": "Question removed from the published bank. You can restore it from Removed questions.",
  "question-restored": "Question restored to the published bank.",
  "question-proposed": "Question sent for super-admin review.",
  "question-approved": "Proposal approved and published.",
  "question-rejected": "Proposal declined.",
  "proposal-reviewed": "This proposal has already been reviewed.",
  "invalid-invitation": "Select an assessment, check the candidate’s email, and use up to 100 characters for their name.",
  "invitation-sent": "Invitation emailed to the candidate.",
  "invitation-created": "Invitation saved. You can copy the link below or retry email delivery.",
  "invitation-revoked": "Invitation revoked.",
  "invitation-unavailable": "This invitation is unavailable or has already been accepted.",
  accepted: "Your assessment is ready.",
  "invalid-response": "Answer every question before submitting.",
  "save-failed": "We couldn’t save your changes. Please try again.",
  "notification-pending": "The email is still pending. You can retry delivery below.",
  "notification-sent": "Email sent.",
};

export function StatusMessage({ status }: { status?: string }) {
  const message = status && Object.hasOwn(messages, status) ? messages[status] : null;
  return message ? <p className="assessment-status" role="status">{message}</p> : null;
}

export function AccountHeader({ title, email, admin }: { title: string; email: string; admin?: boolean }) {
  return (
    <div className="assessment-heading">
      <div>
        <h1>{title}</h1>
        <p>Signed in as {email}</p>
      </div>
      <div className="assessment-row">
        <form action={admin ? signOutAdmin : signOut}><button className="assessment-button secondary">Sign out</button></form>
      </div>
    </div>
  );
}

export function PendingMail({ messages, admin }: {
  messages: { id: string; recipient: string; subject: string }[];
  admin?: boolean;
}) {
  if (!messages.length) return null;
  return (
    <section className="assessment-card assessment-stack">
      <h2>Pending emails</h2>
      {messages.map((message) => (
        <div className="assessment-list-row" key={message.id}>
          <div><strong>{message.subject}</strong><p>{message.recipient}</p></div>
          <form action={admin ? retryAdminNotification : retryNotification}>
            <input type="hidden" name="id" value={message.id} />
            <button className="assessment-button secondary">Retry email</button>
          </form>
        </div>
      ))}
    </section>
  );
}
