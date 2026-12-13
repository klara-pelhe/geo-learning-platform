"use client";

import "@fontsource-variable/figtree";
import "@fontsource-variable/plus-jakarta-sans";
import "../learning.css";
import "./dashboard.css";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, CalendarDays, ClipboardCheck, LayoutGrid, Pause, Play, Plus, Users } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { memo, type ReactNode } from "react";
import { Canopy, ScaleBanner, useQuizMotion } from "@/components/quiz-art";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";

const navigation = [
  { label: "Overview", icon: LayoutGrid, href: "/admin" },
  { label: "Mentors", icon: Users, href: "/admin?view=mentors" },
  { label: "Submissions", icon: ClipboardCheck, href: "/admin?view=submissions" },
  { label: "Question bank", icon: BookOpen, href: "/admin/questions" },
] as const;

export type View = typeof navigation[number]["label"];

type FrameContent = {
  date?: ReactNode;
  children: ReactNode;
};

type LiveProps = FrameContent & { home: string; account: ReactNode };
type Props = { view: View } & (
  | (FrameContent & { preview: true; showView: (view: View) => void; invite: () => void })
  | (LiveProps & { preview?: false })
);

export function LiveDashboardFrame(props: LiveProps) {
  const path = usePathname();
  const search = useSearchParams();
  const tab = search.get("view");
  const view = path === "/admin/questions" ? "Question bank"
    : path.startsWith("/admin/results/") || tab === "submissions" ? "Submissions"
    : tab === "mentors" ? "Mentors" : "Overview";

  return <DashboardFrame {...props} view={view} />;
}

const DashboardSidebar = memo(function DashboardSidebar({ home, paused, account }: {
  home: string;
  paused: boolean;
  account?: ReactNode;
}) {
  return (
    <aside className="sidebar">
      <Canopy paused={paused} question={false} />
      <Link className="brand" href={home} aria-label="Happy Chameleon home">
        <Image src="/happy-chameleon-green-pointed.png" alt="" width={48} height={58} />
        <span>Happy<br />Chameleon</span>
      </Link>
      <div className="dashboard-account">
        <strong>Admin workspace</strong>
        {account ?? <span>Preview · Sample data</span>}
      </div>
    </aside>
  );
});

export function DashboardFrame(props: Props) {
  const { view, date, children } = props;
  const { paused, toggleMotion } = useQuizMotion();
  const motionLabel = paused ? "Play motion" : "Pause motion";
  const invite = <><Plus size={18} aria-hidden="true" />Invite mentor</>;
  const Content = props.preview ? "main" : "div";

  return (
    <div className={["app-shell admin-dashboard", !props.preview && "admin-dashboard-live", paused && "motion-paused"].filter(Boolean).join(" ")}>
      <a href="#dashboard-content" className="skip-link">Skip to content</a>
      <DashboardSidebar home={props.preview ? "/" : props.home} paused={paused} account={props.preview ? undefined : props.account} />
      <div className="workspace">
        <header className="topbar">
          <nav aria-label="Admin workspace">
            {navigation.map(({ label, icon: Icon, href }) => {
              const active = view === label;
              const attributes = {
                className: active ? "nav-button nav-active" : "nav-button",
                "aria-current": active ? "page" as const : undefined,
                "aria-label": label,
                title: label,
                children: <><Icon aria-hidden="true" /><span>{label}</span></>,
              };
              return props.preview
                ? <button key={label} {...attributes} onClick={() => props.showView(label)} />
                : <Link key={label} {...attributes} href={href} />;
            })}
          </nav>
          <div className="topbar-right">
            <Button variant="ghost" size="icon" onClick={toggleMotion} title={motionLabel} aria-label={motionLabel}>
              {paused ? <Play /> : <Pause />}
            </Button>
            <ThemeSwitcher />
          </div>
        </header>
        <Content id="dashboard-content" className="main-content dashboard-main">
          <header className="hero">
            <ScaleBanner paused={paused} />
            <div className="hero-copy">
              <h1>{view === "Overview" ? <>Super admin <em>dashboard</em></> : view}</h1>
              {view === "Overview" && date && <p><CalendarDays size={15} aria-hidden="true" />{date}</p>}
            </div>
            {(view === "Overview" || view === "Mentors") && (props.preview
              ? <button className="dashboard-primary" onClick={props.invite}>{invite}</button>
              : <Link className="dashboard-primary" href="/admin?view=mentors#invite-mentor">{invite}</Link>)}
          </header>
          {children}
        </Content>
      </div>
    </div>
  );
}
