import type { ReactNode } from "react";
import { signOutAdmin } from "../assessments/actions";
import { DashboardFrame, type View } from "./dashboard-frame";

export function AdminDashboard({ view, home, email, date, children }: {
  view: View;
  home: string;
  email: string;
  date?: ReactNode;
  children: ReactNode;
}) {
  return (
    <DashboardFrame view={view} home={home} date={date} account={
      <>
        <span title={email}>{email}</span>
        <form action={signOutAdmin}><button>Sign out</button></form>
      </>
    }>
      {children}
    </DashboardFrame>
  );
}
