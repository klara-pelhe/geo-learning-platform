import type { Metadata } from "next";
import { assessmentConfig } from "@/lib/assessments/config";
import { AssessmentShell } from "./shell";
import "./assessments.css";

export const metadata: Metadata = {
  title: "Candidate Assessments | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AssessmentShell configured={Boolean(assessmentConfig())}>{children}</AssessmentShell>
  );
}
