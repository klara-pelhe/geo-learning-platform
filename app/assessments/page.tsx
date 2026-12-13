import Link from "next/link";
import { MentorContent } from "./workspace";
import { assessmentConfig } from "@/lib/assessments/config";
import { getAccount } from "@/lib/assessments/auth";
import { database, getAssessmentRequests, getMentorAssessment, inviteSummary, mentorStatus, type InvitationSummary } from "@/lib/assessments/data";
import { assessmentCatalog } from "@/lib/assessments/question-data";
import { assessmentEditPath, hasExpired, isId } from "@/lib/assessments/shared";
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

export default async function AssessmentsPage({ searchParams }: { searchParams: Promise<{ edit?: string; status?: string }> }) {
  const config = assessmentConfig();
  if (!config) return null;
  const [account, params] = await Promise.all([getAccount(), searchParams]);
  const editId = isId(params.edit) ? params.edit : null;
  if (!account) {
    const signIn = editId ? "/assessments/sign-in?next=" + encodeURIComponent(assessmentEditPath(editId)) : "/assessments/sign-in";
    return (
      <MentorContent>
        <p>Apply to build assessments from the question bank, propose new questions, and invite candidates.</p>
        <Link href={signIn} className="assessment-button">
          Request to become a mentor
        </Link>
      </MentorContent>
    );
  }
  const db = database();
  const status = account.email === config.admin ? null : await mentorStatus(account.email);
  const [workspace, catalog, editing, requests] = status === "approved" ? await Promise.all([Promise.all([
    db.from("assessments").select("id,title,kind").eq("mentor_email", account.email).order("created_at", { ascending: false }),
    db.from("assessment_invites").select(inviteSummary).eq("mentor_email", account.email)
      .order("created_at", { ascending: false }).returns<InvitationSummary[]>(),
    db.from("assessment_mail").select("id,recipient,subject").eq("owner_email", account.email).is("sent_at", null)
      .order("created_at", { ascending: false }),
  ]), assessmentCatalog(), editId ? getMentorAssessment(editId, account.email) : null,
  editId ? getAssessmentRequests(editId, account.email) : []]) : [null, null, null, []];
  if (workspace?.some((result) => result.error)) throw new Error("Could not load the mentor dashboard");
  const assessments = workspace?.[0].data ?? [];
  const invites = workspace?.[1].data ?? [];
  const available = new Set(invites.filter((invite) => invitationStatus(invite) === "Awaiting candidate").map((invite) => "candidate-invite/" + invite.id));

  return (
    <div className={workspace ? "assessment-stack" : "assessment-stack assessment-narrow mentor-application"}>
      <AccountHeader title={workspace ? "Mentor dashboard" : "Become a mentor"} email={account.email} />
      <StatusMessage status={params.status} />
      {workspace && catalog ? (
        <>
          {assessments.length ? (
            <section className="assessment-card assessment-stack" id="saved-assessments">
              <div className="assessment-heading">
                <h2>Saved assessments</h2>
                <Link href="/assessments#assessment-builder">Create assessment</Link>
              </div>
              {assessments.map(({ id, title, kind }) => (
                <div className="assessment-list-row assessment-wrap" key={id}>
                  <div><strong>{title}</strong><p>{kind === "quiz" ? "Quiz" : "Interview simulation"}</p></div>
                  {editing?.id === id ? <span>Editing</span> : (
                    <Link href={assessmentEditPath(id) + "#assessment-builder"} className="assessment-button secondary" aria-label={"Edit " + title}>Edit</Link>
                  )}
                </div>
              ))}
            </section>
          ) : null}
          <StatusMessage status={params.edit !== undefined && !editing ? "assessment-unavailable" : undefined} />
          <AssessmentBuilder key={editing ? `${editing.id}:${editing.version}` : assessments[0]?.id ?? "new"}
            catalog={catalog} requests={requests} saved={editing ? {
              ...editing, questions: editing.questions.map(({ id, topic, prompt }) => ({ id, topic, prompt })),
            } : undefined} />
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
                <label>Candidate name (optional)<input name="name" maxLength={100} /></label>
                <button className="assessment-button">Create and email invitation</button>
              </form>
            ) : <p>Save an assessment first.</p>}
            {invites.map((invite) => {
              const state = invitationStatus(invite);
              return (
                <div className="assessment-list-row assessment-wrap" key={invite.id}>
                  <div>
                    <strong>{invite.candidate_name ?? invite.candidate_email}</strong>
                    {invite.candidate_name ? <p>{invite.candidate_email}</p> : null}
                    <p>{invite.title} · {state}</p>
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
      ) : account.email === config.admin ? null : (
        <section className="assessment-stack">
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
