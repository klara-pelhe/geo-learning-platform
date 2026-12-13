import type { Metadata } from "next";
import { getAdminAccount } from "@/lib/assessments/auth";
import { AdminDashboard } from "./admin-dashboard";
import { assessmentConfig } from "@/lib/assessments/config";
import { AssessmentShell } from "../assessments/shell";
import "../assessments/assessments.css";

export const metadata: Metadata = {
  title: "Super admin | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const settings = assessmentConfig();
  const account = settings && await getAdminAccount();
  return (
    <AssessmentShell configured={Boolean(settings)} practiceUrl={settings?.origin}>
      {settings && account ? (
        <AdminDashboard home={settings.origin} email={account.email}>{children}</AdminDashboard>
      ) : children}
    </AssessmentShell>
  );
}
