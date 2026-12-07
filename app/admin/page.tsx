import Link from "next/link";
import { requireAdmin } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database, type Mentor } from "@/lib/assessments/data";
import { decideMentor } from "../assessments/actions";
import { AccountHeader, PendingMail, StatusMessage } from "../assessments/ui";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!assessmentConfig()) return null;
  const [account, params] = await Promise.all([requireAdmin(), searchParams]);
  const db = database();
  const [mentors, submissions, mail, proposals] = await Promise.all([
    db.from("assessment_mentors").select("email,status,application")
      .order("created_at", { ascending: false }).returns<Mentor[]>(),
    db.from("assessment_invites").select("id,candidate_email,candidate_name,mentor_email,assessments(title)")
      .not("submitted_at", "is", null).order("submitted_at", { ascending: false })
      .returns<{ id: string; candidate_email: string; candidate_name: string | null; mentor_email: string; assessments: { title: string } | null }[]>(),
    db.from("assessment_mail").select("id,recipient,subject").eq("owner_email", account.email).is("sent_at", null)
      .order("created_at", { ascending: false }),
    db.from("assessment_question_proposals").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  if (mentors.error || submissions.error || mail.error || proposals.error) throw new Error("Could not load the admin dashboard");
  const people = mentors.data ?? [];
  const pending = people.filter((mentor) => mentor.status === "pending");
  const reviewed = people.filter((mentor) => mentor.status !== "pending");

  return (
    <div className="assessment-stack assessment-page-with-aligned-header">
      <AccountHeader title="Super admin dashboard" email={account.email} admin />
      <StatusMessage status={params.status} />
      <section className="assessment-card assessment-stack">
        <h2>Question bank</h2>
        <div className="assessment-row assessment-wrap">
          <Link className="assessment-button" href="/admin/questions">Manage questions</Link>
          <Link className="assessment-button secondary" href="/admin/questions?view=review">
            Mentor proposals ({proposals.count ?? 0} pending)
          </Link>
        </div>
      </section>
      <section className="assessment-card assessment-stack">
        <h2>Mentor applications</h2>
        {pending.length ? pending.map((person) => (
          <div className="assessment-list-row assessment-wrap" key={person.email}>
            <div><strong>{person.email}</strong><p className="assessment-written">{person.application}</p></div>
            <form action={decideMentor} className="assessment-row">
              <input type="hidden" name="email" value={person.email} />
              <button className="assessment-button" name="decision" value="approved">Approve</button>
              <button className="assessment-button secondary" name="decision" value="rejected">Reject</button>
            </form>
          </div>
        )) : <p>No pending applications.</p>}
      </section>
      <section className="assessment-card assessment-stack">
        <h2>Manage mentors</h2>
        <form action={decideMentor} className="assessment-row assessment-wrap">
          <input type="hidden" name="decision" value="invite" />
          <label>Mentor email<input name="email" type="email" required maxLength={254} /></label>
          <button className="assessment-button">Invite mentor</button>
        </form>
        {reviewed.map((person) => (
          <div className="assessment-list-row" key={person.email}>
            <div><strong>{person.email}</strong><p className="assessment-capitalize">{person.status}</p></div>
            {person.status === "approved" ? (
              <form action={decideMentor}>
                <input type="hidden" name="email" value={person.email} />
                <button className="assessment-button secondary" name="decision" value="revoked">Remove access</button>
              </form>
            ) : null}
          </div>
        ))}
      </section>
      <section className="assessment-card assessment-stack">
        <h2>Submissions</h2>
        {submissions.data?.length ? submissions.data.map((invite) => (
          <div className="assessment-list-row" key={invite.id}>
            <div><strong>{invite.assessments?.title || "Assessment"}</strong>
              <p>{invite.candidate_name ? invite.candidate_name + " · " : ""}{invite.candidate_email} · Mentor {invite.mentor_email}</p>
            </div>
            <Link href={"/admin/results/" + invite.id}>View results</Link>
          </div>
        )) : <p>No candidate submissions yet.</p>}
      </section>
      <PendingMail messages={mail.data ?? []} admin />
    </div>
  );
}
