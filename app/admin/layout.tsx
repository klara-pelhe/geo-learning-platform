import type { Metadata } from "next";
import { assessmentConfig } from "@/lib/assessments/config";
import { AssessmentShell } from "../assessments/shell";
import "../assessments/assessments.css";

export const metadata: Metadata = {
  title: "Super admin | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const settings = assessmentConfig();
  return (
    <AssessmentShell configured={Boolean(settings)} practiceUrl={settings?.origin}>
      {children}
    </AssessmentShell>
  );
}
