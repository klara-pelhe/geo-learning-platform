"use client";

export default function AssessmentError({ reset }: { reset: () => void }) {
  return (
    <section className="assessment-card assessment-stack">
      <h1>Assessments are temporarily unavailable</h1>
      <p>Wait a moment and try again.</p>
      <button className="assessment-button" onClick={reset}>Try again</button>
    </section>
  );
}
