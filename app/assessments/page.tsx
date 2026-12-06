import Link from "next/link";
import { assessmentConfig } from "@/lib/assessments/config";
import { getAccount } from "@/lib/assessments/auth";
import { database, inviteSummary, mentorStatus, type InvitationSummary } from "@/lib/assessments/data";
import { assessmentCatalog } from "@/lib/assessments/question-data";
import { hasExpired } from "@/lib/assessments/shared";
import { applyToMentor, inviteCandidate, revokeInvitation } from "./actions";
import { AssessmentBuilder } from "./builder";
import { AccountHeader, PendingMail, StatusMessage } from "./ui";

const labels = {
  pending: "Your application is awaiting review.",
  approved: "Your mentor access is active.",
  rejected: "Your application was declined.",
  revoked: "Your mentor access was removed.",
};

function invitationStatus(invite: InvitationSummary) {
  if (invite.submitted_at) return "Submitted";
  if (invite.revoked_at) return "Revoked";
  if (invite.candidate_id) return "Accepted";
  if (hasExpired(invite.expires_at)) return "Expired";
  return "Awaiting candidate";
}

export default async function AssessmentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const config = assessmentConfig();
  if (!config) return null;
  const [account, params] = await Promise.all([getAccount(), searchParams]);
  if (!account) {
    return (
      <section className="assessment-card assessment-stack">
        <h1>Candidate assessments</h1>
        <p>Sign in to apply as a mentor, manage assessments, or return to an invitation you accepted.</p>
        <Link href="/assessments/sign-in" className="assessment-button">Sign in</Link>
      </section>
    );
  }
  const db = database();
  const [status, candidate] = await Promise.all([
    mentorStatus(account.email),
    db.from("assessment_invites").select(inviteSummary + ",assessments(title)")
      .eq("candidate_id", account.id).order("created_at", { ascending: false })
      .returns<(InvitationSummary & { assessments: { title: string } | null })[]>(),
  ]);
  if (candidate.error) throw new Error("Could not load your candidate assessments");
  const [workspace, catalog] = status === "approved" ? await Promise.all([Promise.all([
    db.from("assessments").select("id,title,kind").eq("mentor_email", account.email).order("created_at", { ascending: false }),
    db.from("assessment_invites").select(inviteSummary).eq("mentor_email", account.email)
      .order("created_at", { ascending: false }).returns<InvitationSummary[]>(),
    db.from("assessment_mail").select("id,recipient,subject").eq("owner_email", account.email).is("sent_at", null)
      .order("created_at", { ascending: false }),
  ]), assessmentCatalog()]) : [null, null];
  if (workspace?.some((result) => result.error)) throw new Error("Could not load the mentor dashboard");
  const assessments = workspace?.[0].data ?? [];
  const invites = workspace?.[1].data ?? [];
  const available = new Set(invites.filter((invite) => invitationStatus(invite) === "Awaiting candidate").map((invite) => "candidate-invite/" + invite.id));

  return (
    <div className="assessment-stack">
      <AccountHeader title={workspace ? "Mentor dashboard" : "Candidate assessments"} email={account.email} admin={account.admin} />
      <StatusMessage status={params.status} />
      {candidate.data?.length ? (
        <section className="assessment-card assessment-stack">
          <h2>Your assessments</h2>
          {candidate.data.map((invite) => (
            <div key={invite.id} className="assessment-list-row">
              <div><strong>{invite.assessments?.title || "Assessment"}</strong><p>{invitationStatus(invite)}</p></div>
              <Link href={"/assessments/invite/" + invite.id}>{invite.submitted_at ? "View confirmation" : "Open assessment"}</Link>
            </div>
          ))}
        </section>
      ) : null}
      {workspace && catalog ? (
        <>
          <AssessmentBuilder catalog={catalog} />
          <section className="assessment-card assessment-stack" id="invites">
            <h2>Invite a candidate</h2>
            {assessments.length ? (
              <form action={inviteCandidate} className="assessment-row assessment-wrap">
                <div className="assessment-field">
                  <label htmlFor="candidate-assessment">Assessment</label>
                  <select id="candidate-assessment" name="assessment" required>
                    {assessments.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                  </select>
                </div>
                <label>Candidate email<input name="email" type="email" required maxLength={254} /></label>
                <button className="assessment-button">Create and email invitation</button>
              </form>
            ) : <p>Save an assessment first.</p>}
            {invites.map((invite) => {
              const state = invitationStatus(invite);
              return (
                <div className="assessment-list-row assessment-wrap" key={invite.id}>
                  <div>
                    <strong>{invite.candidate_email}</strong>
                    <p>{assessments.find((item) => item.id === invite.assessment_id)?.title} · {state}</p>
                  </div>
                  {state === "Awaiting candidate" ? (
                    <div className="assessment-row assessment-wrap">
                      <label>Invitation link<input readOnly value={config.origin + "/assessments/invite/" + invite.id} /></label>
                      <form action={revokeInvitation}>
                        <input type="hidden" name="id" value={invite.id} />
                        <button className="assessment-button secondary">Revoke link</button>
                      </form>
                    </div>
                  ) : null}
                  {invite.submitted_at ? <Link href={"/assessments/results/" + invite.id}>View results</Link> : null}
                </div>
              );
            })}
          </section>
          <PendingMail messages={(workspace[2].data ?? []).filter(({ id }) => !id.startsWith("candidate-invite/") || available.has(id))} />
        </>
      ) : account.admin ? null : (
        <section className="assessment-card assessment-stack">
          <h2>Become a mentor</h2>
          {status ? <p>{labels[status]}</p> : (
            <form action={applyToMentor} className="assessment-stack">
              <label>Tell us why you’d like to be a mentor<textarea name="application" maxLength={1200} rows={4} required /></label>
              <button className="assessment-button">Apply to be a mentor</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
