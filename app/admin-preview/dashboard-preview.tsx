"use client";

import Image from "next/image";
import {
  Activity, ArrowDownRight, ArrowRight, BookOpen, CalendarDays, ChevronRight,
  ClipboardCheck, FileText, Inbox, LayoutGrid, Plus, UserRoundPlus, Users,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  previewDate, sampleCoverage, sampleMentors, sampleReviews, sampleSubmissions,
  type Review, type Submission,
} from "./sample-data";

const navigation = [
  { label: "Overview", icon: LayoutGrid },
  { label: "Mentors", icon: Users },
  { label: "Submissions", icon: ClipboardCheck },
  { label: "Question bank", icon: BookOpen },
] as const;

type View = typeof navigation[number]["label"];
type DialogState = { kind: "invite" } | { kind: "mentor"; email: string } |
  { kind: "review"; review: Review } | { kind: "submission"; submission: Submission };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const score = ({ correct, total }: Submission) => `${Math.round(correct / total * 100)}%`;
const dateLabel = (date: string) => dateFormat.format(new Date(date));
const withinDays = (date: string, days: number) => {
  const age = Date.parse(previewDate) - Date.parse(date);
  return age >= 0 && age < days * 86_400_000;
};

function Avatar({ name }: { name: string }) {
  const initials = name.split(" ").slice(0, 2).map((part) => part[0]).join("");
  return <span className="dashboard-avatar" aria-hidden="true">{initials.toUpperCase()}</span>;
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="dashboard-panel" aria-label={title}>
      <div className="dashboard-panel-heading"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function DashboardPreview() {
  const [view, setView] = useState<View>("Overview");
  const [mentors, setMentors] = useState(sampleMentors);
  const [reviews, setReviews] = useState(sampleReviews);
  const [filter, setFilter] = useState<"Live" | "Test">("Live");
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [notice, setNotice] = useState("");
  const [inviteError, setInviteError] = useState("");

  const activity = mentors.flatMap((mentor) => mentor.events.filter((event) => !event.forAccess)
    .map((event) => ({ ...event, mentor }))).sort((a, b) => b.date.localeCompare(a.date));
  const recentContributors = new Set(activity.filter(({ date }) => withinDays(date, 30)).map(({ mentor }) => mentor.email));
  const openInvitations = mentors.filter(({ status }) => status === "Invited").length;
  const liveSubmissions = sampleSubmissions.filter(({ test }) => !test);
  const recentSubmissions = liveSubmissions.filter(({ date }) => withinDays(date, 7)).length;
  const visibleSubmissions = sampleSubmissions.filter(({ test }) => Boolean(test) === (filter === "Test"));
  const selectedMentor = dialog?.kind === "mentor" ? mentors.find(({ email }) => email === dialog.email) : undefined;
  const nameFor = (email: string) => mentors.find((mentor) => mentor.email === email)?.name ?? email;

  function showView(next: View) {
    setView(next);
    window.scrollTo(0, 0);
  }

  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim().toLowerCase();
    if (mentors.some((mentor) => mentor.email === email)) {
      setInviteError("This email is already in the mentor directory.");
      return;
    }
    if (reviews.some((review) => review.kind === "Mentor application" && review.email === email)) {
      setInviteError("This email has a pending mentor application.");
      return;
    }
    const name = email.split("@")[0];
    setMentors((current) => [...current, {
      name, email, status: "Invited", events: [{ action: "Invitation sent", date: previewDate, context: "Awaiting acceptance", forAccess: true }],
    }]);
    setDialog(null);
    setNotice(`Sample invitation added for ${email}.`);
    showView("Mentors");
  }

  function decide(review: Review, decision: "approved" | "declined") {
    setReviews((current) => current.filter(({ id }) => id !== review.id));
    if (review.kind === "Mentor application" && decision === "approved") {
      setMentors((current) => [...current, {
        name: review.name, email: review.email, status: "Active", events: [
          { action: "Application approved", date: previewDate, context: "Mentor access activated", forAccess: true },
        ],
      }]);
    }
    if (review.kind === "Question proposal") {
      setMentors((current) => current.map((mentor) => mentor.email === review.email ? {
        ...mentor,
        events: mentor.events.map((event) => event.date === review.date && event.action === "Submitted a question proposal"
          ? { ...event, context: `${review.topic} · ${decision === "approved" ? "Approved" : "Declined"}` }
          : event),
      } : mentor));
    }
    setDialog(null);
    setNotice(`Sample ${review.kind.toLowerCase()} ${decision}.`);
  }

  const reviewList = (items: Review[]) => items.length ? (
    <ul className="dashboard-list">
      {items.map((review) => {
        const Icon = review.kind === "Mentor application" ? UserRoundPlus : FileText;
        return (
          <li className="dashboard-list-row" key={review.id}>
            <span className="dashboard-row-icon"><Icon size={17} aria-hidden="true" /></span>
            <div className="dashboard-row-copy">
              <strong>{review.topic ?? review.name}</strong>
              <span>{review.kind} {review.topic ? `· ${review.name}` : `· ${dateLabel(review.date)}`}</span>
            </div>
            <button className="dashboard-review-button" onClick={() => setDialog({ kind: "review", review })}
              aria-label={`Review ${review.topic ?? review.name}`}>Review<ChevronRight size={14} aria-hidden="true" /></button>
          </li>
        );
      })}
    </ul>
  ) : <p className="dashboard-empty">You’re all caught up.</p>;

  const activityList = (
    <ul className="dashboard-list">
      {activity.slice(0, 3).map(({ mentor, action, date }) => (
        <li key={`${mentor.email}-${action}-${date}`}>
          <button className="dashboard-list-row dashboard-activity-row" onClick={() => setDialog({ kind: "mentor", email: mentor.email })}>
            <Avatar name={mentor.name} />
            <div className="dashboard-row-copy"><strong>{mentor.name}</strong><span>{action}</span></div>
            <time dateTime={date}>{dateLabel(date)}</time>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );

  const submissionsPanel = (
    <Panel title={view === "Overview" ? "Recent submissions" : "Assessment submissions"} action={
      <div className="dashboard-segmented" role="group" aria-label="Submission type">
        {(["Live", "Test"] as const).map((type) => (
          <button key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>
        ))}
      </div>
    }>
      <div className="dashboard-table-wrap" tabIndex={0} role="region" aria-label="Submission results">
        <table className="dashboard-table">
          <thead><tr><th scope="col">Candidate</th><th scope="col">Mentor</th><th scope="col">Submitted</th><th scope="col">Score</th><th scope="col"><span className="sr-only">Result details</span></th></tr></thead>
          <tbody>{visibleSubmissions.map((submission) => (
            <tr key={submission.candidate}>
              <th scope="row">{submission.candidate}<span>{submission.assessment}</span></th>
              <td>{nameFor(submission.mentor)}</td><td><time dateTime={submission.date}>{dateLabel(submission.date)}</time></td>
              <td><span className="dashboard-score">{score(submission)}</span></td>
              <td><button className="dashboard-icon-button" onClick={() => setDialog({ kind: "submission", submission })}
                aria-label={`View results for ${submission.candidate}`}><ArrowRight size={16} aria-hidden="true" /></button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </Panel>
  );

  const coveragePanel = (
    <Panel title="Question bank coverage" action={view === "Overview" && (
      <button className="dashboard-text-button" onClick={() => showView("Question bank")}>View bank <ArrowRight size={15} aria-hidden="true" /></button>
    )}>
      <dl className="dashboard-coverage">
        {sampleCoverage.map(({ topic, count }) => (
          <div key={topic}><dt>{topic}</dt><dd>{count}</dd></div>
        ))}
      </dl>
    </Panel>
  );

  return (
    <div className="admin-dashboard">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <Image src="/happy-chameleon-green-pointed.png" width={28} height={36} alt="" />
          <div><strong>Happy Chameleon</strong><span>Admin workspace</span></div>
        </div>
        <nav aria-label="Admin workspace" className="dashboard-nav">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} aria-current={view === label ? "page" : undefined} onClick={() => showView(label)}>
              <Icon size={18} aria-hidden="true" />{label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-topbar"><span className="dashboard-demo"><span aria-hidden="true" />Preview · Sample data</span><ThemeSwitcher /></div>
        <header className="dashboard-page-heading">
          <div><h1>{view === "Overview" ? "Super admin dashboard" : view}</h1>
            {view === "Overview" && <p><CalendarDays size={15} aria-hidden="true" /><time dateTime={previewDate}>7 December 2026</time></p>}
          </div>
          {(view === "Overview" || view === "Mentors") && (
            <button className="dashboard-primary" onClick={() => { setInviteError(""); setDialog({ kind: "invite" }); }}>
              <Plus size={18} aria-hidden="true" />Invite mentor
            </button>
          )}
        </header>
        <p role="status" className={notice ? "dashboard-notice" : "sr-only"}>{notice}</p>

        {view === "Overview" && (
          <>
            <div className="dashboard-metrics" aria-label="Dashboard totals">
              {[
                { label: "Pending reviews", value: reviews.length, caption: "Applications and question proposals", icon: Inbox, section: "review-queue" },
                { label: "Contributing mentors", value: recentContributors.size, caption: "Active in the past 30 days", icon: Users, target: "Mentors" as const },
                { label: "Candidate submissions", value: recentSubmissions, caption: "Submitted in the past 7 days", icon: ClipboardCheck, target: "Submissions" as const },
              ].map(({ label, value, caption, icon: Icon, section, target }) => (
                <button className="dashboard-metric" key={label} onClick={() => {
                  if (target) { if (target === "Submissions") setFilter("Live"); showView(target); }
                  else document.getElementById(section ?? "")?.focus();
                }}>
                  <span className="dashboard-metric-label"><Icon size={17} aria-hidden="true" />{label}</span>
                  <strong>{value}</strong><span className="dashboard-metric-caption">{caption}</span>
                  <ArrowDownRight className="dashboard-metric-arrow" size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="dashboard-grid">
              <div id="review-queue" tabIndex={-1} className="dashboard-queue">
                <Panel title="Needs attention" action={<span className="dashboard-pill warning">{reviews.length} pending</span>}>
                  {reviewList(reviews)}
                </Panel>
              </div>
              <Panel title="Mentor activity" action={<Activity className="dashboard-heading-icon" size={20} aria-hidden="true" />}>
                {activityList}
                <div className="dashboard-panel-footer">
                  <span>{openInvitations} open {openInvitations === 1 ? "invitation" : "invitations"}</span>
                  <button className="dashboard-text-button" onClick={() => showView("Mentors")}>View mentors <ArrowRight size={15} aria-hidden="true" /></button>
                </div>
              </Panel>
              {submissionsPanel}
              {coveragePanel}
            </div>
          </>
        )}

        {view === "Mentors" && (
          <Panel title="Mentor directory" action={<span className="dashboard-pill">{openInvitations} invited</span>}>
            <div className="dashboard-table-wrap" tabIndex={0} role="region" aria-label="Mentor directory">
              <table className="dashboard-table dashboard-mentor-table">
                <thead><tr><th scope="col">Mentor</th><th scope="col">Account</th><th scope="col">Last activity</th><th scope="col">Latest action</th><th scope="col">Proposals</th><th scope="col">Submissions</th></tr></thead>
                <tbody>{mentors.map((mentor) => {
                  const latest = activity.find((event) => event.mentor.email === mentor.email);
                  return (
                    <tr key={mentor.email}>
                      <th scope="row"><button className="dashboard-mentor-link" onClick={() => setDialog({ kind: "mentor", email: mentor.email })}>
                        <Avatar name={mentor.name} /><div>{mentor.name}<span>{mentor.email}</span></div><ChevronRight size={15} aria-hidden="true" />
                      </button></th>
                      <td><span className={`dashboard-pill${mentor.status === "Invited" ? " warning" : ""}`}>{mentor.status}</span></td>
                      <td>{latest ? <time dateTime={latest.date}>{dateLabel(latest.date)}</time> : "—"}</td>
                      <td>{latest?.action ?? "No activity yet"}</td>
                      <td>{mentor.events.filter(({ action }) => action === "Submitted a question proposal").length}</td>
                      <td>{liveSubmissions.filter(({ mentor: email }) => email === mentor.email).length}</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </Panel>
        )}
        {view === "Submissions" && submissionsPanel}
        {view === "Question bank" && <div className="dashboard-grid">{coveragePanel}
          <Panel title="Mentor proposals">{reviewList(reviews.filter(({ kind }) => kind === "Question proposal"))}</Panel>
        </div>}
      </main>

      <Dialog open={dialog !== null} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="dashboard-dialog">
          {dialog?.kind === "invite" && (
            <>
              <DialogTitle>Invite mentor</DialogTitle>
              <DialogDescription>Add a sample invitation to try the mentor directory.</DialogDescription>
              <form className="dashboard-invite-form" onSubmit={invite}>
                <label>Mentor email<input name="email" type="email" placeholder="mentor@example.com" required maxLength={254} /></label>
                {inviteError && <p role="alert">{inviteError}</p>}
                <button className="dashboard-primary">Add sample invitation</button>
              </form>
            </>
          )}
          {selectedMentor && (
            <>
              <DialogTitle>{selectedMentor.name}</DialogTitle>
              <DialogDescription>{selectedMentor.email} · {selectedMentor.status}</DialogDescription>
              <h3>Activity timeline</h3>
              <ol className="dashboard-timeline">
                {selectedMentor.events.map(({ action, date, context }) => (
                  <li key={`${date}-${action}`}><time dateTime={date}>{dateLabel(date)}</time><div><strong>{action}</strong><span>{context}</span></div></li>
                ))}
              </ol>
            </>
          )}
          {dialog?.kind === "review" && (
            <>
              <DialogTitle>{dialog.review.topic ?? dialog.review.name}</DialogTitle>
              <DialogDescription>{dialog.review.kind} · {dialog.review.email} · {dateLabel(dialog.review.date)}</DialogDescription>
              <p>{dialog.review.kind === "Mentor application"
                ? "Júlia would like to mentor learners preparing for technical SEO roles."
                : "Sample proposal for this topic, awaiting your review."}</p>
              <div className="dashboard-dialog-actions">
                <button className="dashboard-review-button" onClick={() => decide(dialog.review, "declined")}>Decline</button>
                <button className="dashboard-primary" onClick={() => decide(dialog.review, "approved")}>Approve</button>
              </div>
            </>
          )}
          {dialog?.kind === "submission" && (
            <>
              <DialogTitle>{dialog.submission.candidate}</DialogTitle>
              <DialogDescription>{dialog.submission.assessment}</DialogDescription>
              <dl className="dashboard-coverage dashboard-result">
                <div><dt>Score</dt><dd>{dialog.submission.correct}/{dialog.submission.total} · {score(dialog.submission)}</dd></div>
                <div><dt>Mentor</dt><dd>{nameFor(dialog.submission.mentor)}</dd></div>
                <div><dt>Submitted</dt><dd>{dateLabel(dialog.submission.date)}</dd></div>
                <div><dt>Type</dt><dd>{dialog.submission.test ? "Test" : "Live"}</dd></div>
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
