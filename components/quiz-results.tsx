"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type Ref } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { certificateArtwork, certificateHeight, certificateWidth, drawCertificateLettering } from "@/lib/certificate";
import { setCertificateName, type QuizProgress } from "@/lib/progress";
import type { Question } from "@/lib/quiz-schema";
import type { QuestionSets } from "@/lib/quiz";

type Props = {
  progress: QuizProgress;
  questions: Question[];
  questionSets: QuestionSets;
  correct: number;
  level: string;
  mode: string;
  headingRef: Ref<HTMLHeadingElement>;
};

export function QuizResults({ progress, questions, questionSets, correct, level, mode, headingRef }: Props) {
  const quiz = `${level} ${mode} quiz`;
  const date = progress.completedAt
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(progress.completedAt)
    : "";
  const name = progress.certificateName || "";
  const lettering = useRef<HTMLCanvasElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [busy, setBusy] = useState<"results" | "certificate" | null>(null);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    if (lettering.current) drawCertificateLettering(lettering.current, name, quiz, date);
  }, [name, quiz, date]);

  async function download(kind: "results" | "certificate") {
    setError("");
    setBusy(kind);
    try {
      const pdf = await import("@/lib/quiz-pdfs");
      if (kind === "results") pdf.downloadResults(quiz, date, questions, progress.answers, correct);
      else if (lettering.current) await pdf.downloadCertificate(quiz, lettering.current);
    } catch {
      setError(`We couldn’t download your ${kind}. Please try again.`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="completion" aria-labelledby="completion-heading">
      <div className="completion-brand">
        <Image src="/happy-chameleon-green-pointed.png" alt="" width={48} height={48} />
        Happy Chameleon
      </div>
      <div className="completion-spread">
        <div className="completion-summary">
          <span className="completion-level">{level} · {mode}</span>
          <h1 id="completion-heading" ref={headingRef} tabIndex={-1}>
            {correct / questions.length >= 0.8 ? "You’re sending strong signals." : "A little wiser. A step ahead."}
          </h1>
          <div className="result-score">
            <strong>{Math.round(correct / questions.length * 100)}%</strong>
            <span>{correct} / {questions.length} correct</span>
          </div>
          <Button className="primary-action" disabled={busy !== null} onClick={() => download("results")}>
            <Download aria-hidden="true" /> {busy === "results" ? "Preparing results…" : "Download results PDF"}
          </Button>
          <Button variant="link" onClick={() => document.getElementById("answer-review")?.focus()}>
            Review your answers
          </Button>
        </div>
        <div className="completion-certificate">
          <div className="certificate-paper" role="img"
            aria-label={["Happy Chameleon Certificate of Completion", name, quiz, date].filter(Boolean).join(", ")}>
            <Image src={certificateArtwork} alt="" fill unoptimized />
            <canvas ref={lettering} width={certificateWidth} height={certificateHeight} aria-hidden="true" />
          </div>
          <div className="certificate-actions">
            <Button ref={editButton} variant="link" disabled={busy !== null}
              onClick={() => { setDraft(name); setEditing(true); }}>
              {name ? "Edit name" : "Add your name"}
            </Button>
            <Button variant="outline" disabled={busy !== null} onClick={() => download("certificate")}>
              <Download aria-hidden="true" /> {busy === "certificate" ? "Preparing certificate…" : "Download certificate PDF"}
            </Button>
          </div>
        </div>
      </div>
      {error && <p role="alert" className="download-error">{error}</p>}
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent initialFocus={nameInput} finalFocus={editButton}>
          <DialogHeader>
            <DialogTitle>Personalize your certificate</DialogTitle>
            <DialogDescription>Enter your name as you’d like it to appear on the PDF.</DialogDescription>
          </DialogHeader>
          <form className="certificate-form" onSubmit={(event) => {
            event.preventDefault();
            if (progress.sessionId) setCertificateName(progress.level, progress.sessionId, draft, questionSets);
            setEditing(false);
          }}>
            <label htmlFor="certificate-name">Name on certificate (optional)</label>
            <Input id="certificate-name" ref={nameInput} autoComplete="name" maxLength={100}
              value={draft} onChange={(event) => setDraft(event.target.value)} />
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
              <Button type="submit">Save name</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
