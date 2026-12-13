import type { Metadata } from "next";
import { assessmentConfig } from "@/lib/assessments/config";
import { AssessmentWorkspace } from "./workspace";
import "./assessments.css";

export const metadata: Metadata = {
  title: "Candidate Assessments | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AssessmentWorkspace>
      {assessmentConfig() ? children : (
        <section className="assessment-card assessment-stack">
          <h1>Candidate assessments</h1>
          <p>Assessments will be available once the workspace is configured.</p>
        </section>
      )}
    </AssessmentWorkspace>
  );
}
