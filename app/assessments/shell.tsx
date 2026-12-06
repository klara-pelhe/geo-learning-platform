import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";

export function AssessmentShell({ children, configured, practiceUrl = "/" }: {
  children: React.ReactNode;
  configured: boolean;
  practiceUrl?: string;
}) {
  return (
    <div className="assessment-shell">
      <header className="assessment-header">
        <Link href={practiceUrl}>Happy Chameleon</Link>
        <ThemeSwitcher />
      </header>
      <main className="assessment-main">
        {configured ? children : (
          <section className="assessment-card assessment-stack">
            <h1>Candidate assessments</h1>
            <p>Assessments will be available once the workspace is configured.</p>
            <Link href={practiceUrl}>Return to practice</Link>
          </section>
        )}
      </main>
    </div>
  );
}
