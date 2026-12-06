import type { Metadata } from "next";
import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { assessmentConfig } from "@/lib/assessments/config";
import "./assessments.css";

export const metadata: Metadata = {
  title: "Candidate Assessments | Happy Chameleon",
  robots: { index: false, follow: false },
};

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="assessment-shell">
      <header className="assessment-header">
        <Link href="/">Happy Chameleon</Link>
        <nav aria-label="Assessment navigation">
          <Link href="/assessments">Assessments</Link>
          <ThemeSwitcher />
        </nav>
      </header>
      <main className="assessment-main">
        {assessmentConfig() ? children : (
          <section className="assessment-card assessment-stack">
            <h1>Candidate assessments</h1>
            <p>Assessments will be available once the account setup is complete.</p>
            <Link href="/">Return to practice</Link>
          </section>
        )}
      </main>
    </div>
  );
}
