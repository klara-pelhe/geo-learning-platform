import Image from "next/image";
import Link from "next/link";
import {
  Activity, ArrowDownRight, ArrowRight, BookOpen, CalendarDays, ChevronRight, ClipboardCheck,
  FileText, Inbox, LayoutGrid, Plus, UserRoundPlus, Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { requireAdmin } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database } from "@/lib/assessments/data";
import {
  dashboardMail, dashboardMentors, dashboardOverview, dashboardSubmissions, type DashboardMentor,
} from "@/lib/assessments/admin-dashboard";
import { readEmail } from "@/lib/assessments/shared";
import { decideMentor, signOutAdmin } from "../assessments/actions";
import { PendingMail, StatusMessage } from "../assessments/ui";
import "./dashboard.css";

const navigation = [
  { label: "Overview", icon: LayoutGrid, href: "/admin" },
  { label: "Mentors", icon: Users, href: "/admin?view=mentors" },
  { label: "Submissions", icon: ClipboardCheck, href: "/admin?view=submissions" },
  { label: "Question bank", icon: BookOpen, href: "/admin/questions" },
] as const;

const mentorStatus = { pending: "Pending", approved: "Active", rejected: "Declined", revoked: "Revoked" };
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{shortDate.format(new Date(date))}</time>;
}

function mentorUrl(email: string, page = 1) {
  const search = new URLSearchParams({ view: "mentors", mentor: email });
  if (page > 1) search.set("page", String(page));
  return "/admin?" + search.toString() + "#mentor-timeline";
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="dashboard-panel" aria-label={title}>
      <div className="dashboard-panel-heading"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

function Pages({ href, page, more }: { href: string; page: number; more: boolean }) {
  if (page === 1 && !more) return null;
  return (
    <nav className="dashboard-pages" aria-label="Pages">
      {page > 1 && <Link href={href + "&page=" + (page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {more && <Link href={href + "&page=" + (page + 1)}>Next</Link>}
    </nav>
  );
}

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ status?: string; view?: string; page?: string; type?: string; mentor?: string }>;
}) {
  const settings = assessmentConfig();
  if (!settings) return null;
  const [account, params] = await Promise.all([requireAdmin(), searchParams]);
  const view = params.view === "mentors" ? "Mentors" : params.view === "submissions" ? "Submissions" : "Overview";
  const page = /^[1-9]\d{0,4}$/.test(params.page ?? "") ? Number(params.page) : 1;
  const test = params.type === "test";
  const db = database();
  const now = new Date();

  return (
    <div className="admin-dashboard admin-dashboard-live">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" href={settings.origin}>
          <Image src="/happy-chameleon-green-pointed.png" width={28} height={36} alt="" />
          <div><strong>Happy Chameleon</strong><span>Admin workspace</span></div>
        </Link>
        <nav aria-label="Admin workspace" className="dashboard-nav">
          {navigation.map(({ label, icon: Icon, href }) => (
            <Link key={label} href={href} aria-current={view === label ? "page" : undefined}>
              <Icon size={18} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <span className="dashboard-account">{account.email}</span>
          <div className="dashboard-account-actions"><form action={signOutAdmin}><button className="dashboard-review-button">Sign out</button></form><ThemeSwitcher /></div>
        </div>
        <header className="dashboard-page-heading">
          <div><h1>{view === "Overview" ? "Super admin dashboard" : view}</h1>
            {view === "Overview" && <p><CalendarDays size={15} aria-hidden="true" /><time dateTime={now.toISOString()}>{longDate.format(now)}</time></p>}
          </div>
          {view !== "Submissions" && <Link className="dashboard-primary" href="/admin?view=mentors#invite-mentor"><Plus size={18} aria-hidden="true" />Invite mentor</Link>}
        </header>
        <StatusMessage status={params.status} />
        {view === "Overview" && <Overview db={db} now={now} email={account.email} test={test} />}
        {view === "Mentors" && <MentorDirectory db={db} page={page} selected={typeof params.mentor === "string" ? readEmail(params.mentor) : null} />}
        {view === "Submissions" && <Submissions db={db} test={test} page={page} />}
      </div>
    </div>
  );
}

type Database = ReturnType<typeof database>;

async function Overview({ db, now, email, test }: { db: Database; now: Date; email: string; test: boolean }) {
  const [overview, mail] = await Promise.all([dashboardOverview(db, now), dashboardMail(db, email)]);
  const pending = overview.applications.length + overview.proposalCount;
  return (
    <>
      <div className="dashboard-metrics" aria-label="Dashboard totals">
        {[
          { label: "Pending reviews", value: pending, caption: "Applications and question proposals", icon: Inbox, href: "#review-queue" },
          { label: "Contributing mentors", value: overview.contributors, caption: "Active in the past 30 days", icon: Users, href: "/admin?view=mentors" },
          { label: "Candidate submissions", value: overview.recentSubmissions, caption: "Live submissions in the past 7 days", icon: ClipboardCheck, href: "/admin?view=submissions" },
        ].map(({ label, value, caption, icon: Icon, href }) => (
          <Link className="dashboard-metric" key={label} href={href}>
            <span className="dashboard-metric-label"><Icon size={17} aria-hidden="true" />{label}</span>
            <strong>{value}</strong><span className="dashboard-metric-caption">{caption}</span>
            <ArrowDownRight className="dashboard-metric-arrow" size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <div className="dashboard-grid">
        <div id="review-queue" className="dashboard-queue" tabIndex={-1}>
          <Panel title="Needs attention" action={<span className="dashboard-pill warning">{pending} pending</span>}>
            {pending === 0 && <p className="dashboard-empty">You’re all caught up.</p>}
            <ul className="dashboard-list">
              {overview.applications.map((mentor) => (
                <li key={mentor.email}>
                  <details className="dashboard-application">
                    <summary className="dashboard-list-row">
                      <span className="dashboard-row-icon"><UserRoundPlus size={17} aria-hidden="true" /></span>
                      <span className="dashboard-row-copy"><strong>{mentor.email}</strong><span>Mentor application · <DateLabel date={mentor.created_at} /></span></span>
                      <span className="dashboard-review-button">Review <ChevronRight size={14} aria-hidden="true" /></span>
                    </summary>
                    <p className="assessment-written">{mentor.application}</p>
                    <form action={decideMentor} className="dashboard-dialog-actions">
                      <input type="hidden" name="email" value={mentor.email} />
                      <button className="dashboard-review-button" name="decision" value="rejected">Decline</button>
                      <button className="dashboard-primary" name="decision" value="approved">Approve</button>
                    </form>
                  </details>
                </li>
              ))}
              {overview.proposals.map((proposal) => (
                <li className="dashboard-list-row" key={proposal.id}>
                  <span className="dashboard-row-icon"><FileText size={17} aria-hidden="true" /></span>
                  <div className="dashboard-row-copy"><strong>{proposal.topic ?? "Question request"}</strong><span>Question proposal · {proposal.mentor_email}</span></div>
                  <Link className="dashboard-review-button" href={"/admin/questions?view=review&proposal=" + proposal.id}>Review <ChevronRight size={14} aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
            {overview.proposalCount > overview.proposals.length && <Link className="dashboard-text-button" href="/admin/questions?view=review">View all proposals <ArrowRight size={15} aria-hidden="true" /></Link>}
          </Panel>
        </div>
        <Panel title="Mentor activity" action={<Activity className="dashboard-heading-icon" size={20} aria-hidden="true" />}>
          {overview.activity.length ? (
            <ul className="dashboard-list">
              {overview.activity.map((event) => (
                <li key={event.id}>
                  <Link className="dashboard-list-row dashboard-activity-row" href={mentorUrl(event.email)}>
                    <span className="dashboard-avatar" aria-hidden="true">{event.email.slice(0, 2).toUpperCase()}</span>
                    <span className="dashboard-row-copy"><strong>{event.email}</strong><span>{event.action}</span></span>
                    <DateLabel date={event.date} /><ChevronRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="dashboard-empty">No mentor activity yet.</p>}
          <div className="dashboard-panel-footer">
            <span>{overview.openInvites} open candidate {overview.openInvites === 1 ? "invitation" : "invitations"}</span>
            <Link className="dashboard-text-button" href="/admin?view=mentors">View mentors <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </Panel>
        <Submissions db={db} test={test} page={1} overview />
        <Panel title="Question bank coverage" action={<Link className="dashboard-text-button" href="/admin/questions">Manage questions <ArrowRight size={15} aria-hidden="true" /></Link>}>
          <dl className="dashboard-coverage">{overview.coverage.map(([topic, total]) => <div key={topic}><dt>{topic}</dt><dd>{total}</dd></div>)}</dl>
        </Panel>
      </div>
      <PendingMail messages={mail} admin />
    </>
  );
}

async function Submissions({ db, test, page, overview = false }: { db: Database; test: boolean; page: number; overview?: boolean }) {
  const { items, more } = await dashboardSubmissions(db, test, page, overview ? 5 : undefined);
  const base = overview ? "/admin?" : "/admin?view=submissions&";
  const anchor = overview ? "#submissions" : "";
  return (
    <div id="submissions" className="dashboard-queue" tabIndex={-1}>
      <Panel title={overview ? "Recent submissions" : "Assessment submissions"} action={
        <nav className="dashboard-segmented" aria-label="Submission type">
          <Link href={base + "type=live" + anchor} aria-current={!test ? "page" : undefined}>Live</Link>
          <Link href={base + "type=test" + anchor} aria-current={test ? "page" : undefined}>Test</Link>
        </nav>
      }>
        {test && <p className="dashboard-test-note">Test assessment titles start with <code>[Test]</code>.</p>}
        {items.length ? (
          <div className="dashboard-table-wrap" tabIndex={0} role="region" aria-label="Submission results">
            <table className="dashboard-table">
              <thead><tr><th scope="col">Candidate</th><th scope="col">Mentor</th><th scope="col">Submitted</th><th scope="col">Score</th><th scope="col"><span className="sr-only">Result details</span></th></tr></thead>
              <tbody>{items.map((item) => {
                const name = item.candidate_name || item.candidate_email;
                const total = item.assessment_snapshot.questions.length;
                const percentage = item.assessment_snapshot.kind === "quiz" && item.score !== null && total > 0
                  ? Math.round(item.score / total * 100) : null;
                return (
                  <tr key={item.id}>
                    <th scope="row">{name}<span>{item.assessment_snapshot.title}</span></th>
                    <td>{item.mentor_email}</td><td><DateLabel date={item.submitted_at} /></td>
                    <td>{percentage !== null ? <span className="dashboard-score">{percentage}%</span> : "—"}</td>
                    <td><Link className="dashboard-icon-button" href={"/admin/results/" + item.id} aria-label={"View results for " + name}><ArrowRight size={16} aria-hidden="true" /></Link></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">{page > 1 ? "No submissions on this page." : `No ${test ? "test" : "live"} submissions yet.`}</p>}
        {overview ? <Link href={"/admin?view=submissions" + (test ? "&type=test" : "")} className="dashboard-text-button">View all submissions <ArrowRight size={15} aria-hidden="true" /></Link>
          : <Pages href={base + (test ? "type=test" : "type=live")} page={page} more={more} />}
      </Panel>
    </div>
  );
}

function MentorAccess({ mentor }: { mentor: DashboardMentor }) {
  if (mentor.status !== "approved") return null;
  return (
    <form action={decideMentor}>
      <input type="hidden" name="email" value={mentor.email} />
      <button className="dashboard-review-button" name="decision" value="revoked">Remove access</button>
    </form>
  );
}

async function MentorDirectory({ db, page, selected }: { db: Database; page: number; selected: string | null }) {
  const { people, more, selected: mentor, timeline } = await dashboardMentors(db, page, selected);
  return (
    <div className="dashboard-mentor-view">
      <div id="invite-mentor" className="dashboard-queue" tabIndex={-1}>
        <Panel title="Invite mentor">
          <form className="assessment-row assessment-wrap dashboard-invite-form" action={decideMentor}>
            <input type="hidden" name="decision" value="invite" />
            <label>Mentor email<input name="email" type="email" required maxLength={254} /></label>
            <button className="dashboard-primary">Send invitation</button>
          </form>
        </Panel>
      </div>
      {selected && <div id="mentor-timeline" className="dashboard-queue" tabIndex={-1}>
        <Panel title="Activity timeline" action={mentor && <MentorAccess mentor={mentor} />}>
          {mentor ? (
            <>
              <div className="dashboard-mentor-identity"><strong>{mentor.email}</strong><span className="dashboard-pill">{mentorStatus[mentor.status]}</span></div>
              {mentor.decided_at && <p className="dashboard-test-note">Access updated <DateLabel date={mentor.decided_at} /></p>}
              {timeline.length ? <ol className="dashboard-timeline">{timeline.map((event) => (
                <li key={event.id}><DateLabel date={event.date} /><div><strong>{event.action}</strong><span>{event.href ? <Link href={event.href}>{event.context}</Link> : event.context}</span></div></li>
              ))}</ol> : <p className="dashboard-empty">No activity recorded for this mentor yet.</p>}
            </>
          ) : <p className="dashboard-empty">Mentor record unavailable.</p>}
        </Panel>
      </div>}
      <Panel title="Mentor directory">
        {people.length ? <div className="dashboard-table-wrap" tabIndex={0} role="region" aria-label="Mentor directory">
          <table className="dashboard-table dashboard-mentor-table">
            <thead><tr><th scope="col">Mentor</th><th scope="col">Account</th><th scope="col">Last activity</th><th scope="col">Latest action</th><th scope="col">Proposals</th><th scope="col">Live submissions</th><th scope="col"><span className="sr-only">Access controls</span></th></tr></thead>
            <tbody>{people.map((person) => (
              <tr key={person.email}>
                <th scope="row"><Link className="dashboard-mentor-link" href={mentorUrl(person.email, page)}>{person.email}<ChevronRight size={15} aria-hidden="true" /></Link></th>
                <td><span className={person.status === "pending" ? "dashboard-pill warning" : "dashboard-pill"}>{mentorStatus[person.status]}</span></td>
                <td>{person.latest ? <DateLabel date={person.latest.date} /> : "—"}</td><td>{person.latest?.action ?? "No activity yet"}</td>
                <td>{person.proposals}</td><td>{person.submissions}</td><td><MentorAccess mentor={person} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p className="dashboard-empty">{page > 1 ? "No mentors on this page." : "No mentors yet."}</p>}
        <Pages href="/admin?view=mentors" page={page} more={more} />
      </Panel>
    </div>
  );
}
