import type { ReactNode } from "react";
import { signOutAdmin } from "../assessments/actions";
import { LiveDashboardFrame } from "./dashboard-frame";

export function AdminDashboard({ home, email, children }: {
  home: string;
  email: string;
  children: ReactNode;
}) {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <LiveDashboardFrame home={home} date={<time dateTime={now.toISOString()}>{date.format(now)}</time>} account={
      <>
        <span title={email}>{email}</span>
        <form action={signOutAdmin}><button>Sign out</button></form>
      </>
    }>
      {children}
    </LiveDashboardFrame>
  );
}
