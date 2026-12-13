"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LearningShell, MotionButton } from "@/components/learning-shell";
import { useQuizMotion } from "@/components/quiz-art";

function SignInBackLink() {
  const next = useSearchParams().get("next");
  if (next?.startsWith("/assessments/invite/")) return <PracticeLink />;
  const href = next?.startsWith("/assessments?edit=") ? next : "/assessments";
  return (
    <Link className="practice-link" href={href}>
      <ArrowLeft size={17} /> Back to mentor page
    </Link>
  );
}

function PracticeLink() {
  return (
    <Link className="practice-link" href="/">
      <ArrowLeft size={17} /> Back to practice
    </Link>
  );
}

export function AssessmentWorkspace({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const { paused, toggleMotion } = useQuizMotion();
  return (
    <LearningShell
      paused={paused}
      navigation={segment === "sign-in" ? (
        <Suspense fallback={<PracticeLink />}>
          <SignInBackLink />
        </Suspense>
      ) : <PracticeLink />}
      controls={<MotionButton paused={paused} toggleMotion={toggleMotion} />}
      mainClassName="assessment-shell assessment-main"
    >
      {children}
    </LearningShell>
  );
}

export function MentorContent({ children }: { children: React.ReactNode }) {
  return (
    <section className="assessment-narrow assessment-stack mentor-content">
      <h1>Become a mentor</h1>
      {children}
    </section>
  );
}
