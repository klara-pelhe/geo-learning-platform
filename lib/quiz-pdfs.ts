import { answerText } from "./quiz-format";
import { jsPDF } from "jspdf";
import { certificateArtwork } from "./certificate";
import type { Question } from "./quiz-schema";

export async function downloadCertificate(quiz: string, lettering: HTMLCanvasElement) {
  const response = await fetch(certificateArtwork);
  if (!response.ok) throw new Error("Could not load the certificate artwork");
  const art = new Uint8Array(await response.arrayBuffer());
  const doc = new jsPDF({ orientation: "landscape", format: "a4", compress: true });
  doc.setProperties({ title: `${quiz} – Certificate of Completion`, author: "Happy Chameleon" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  doc.addImage(art, "JPEG", 0, 0, width, height);
  doc.addImage(lettering, "PNG", 0, 0, width, height, undefined, "FAST");
  doc.save(`Happy Chameleon - ${quiz} - Certificate.pdf`);
}

export function downloadResults(
  quiz: string, date: string, questions: Question[], answers: (number | null)[], correct: number,
) {
  const doc = new jsPDF({ format: "a4", unit: "pt", compress: true });
  doc.setProperties({ title: `${quiz} – Results`, author: "Happy Chameleon" });
  const margin = 48;
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const textWidth = width - margin * 2;
  const green = "#315c42";
  const ink = "#293b31";
  let y = 0;

  function header() {
    doc.setFont("times", "bold").setFontSize(15).setTextColor(green);
    doc.text("Happy Chameleon", margin, 40);
    doc.setDrawColor("#bccab9").line(margin, 50, width - margin, 50);
    y = 78;
  }
  const nextPage = () => { doc.addPage(); header(); };
  header();
  doc.setFont("times", "normal").setFontSize(27).setTextColor(ink);
  doc.text(`${quiz} results`, margin, y);
  y += 26;
  doc.setFont("helvetica", "bold").setFontSize(12);
  doc.text(`${correct} of ${questions.length} correct  (${Math.round(correct / questions.length * 100)}%)`, margin, y);
  y += 20;
  if (date) {
    doc.setFont("helvetica", "normal").setFontSize(10);
    doc.text(`Completed ${date}`, margin, y);
    y += 18;
  }
  y += 12;
  doc.setFont("times", "bold").setFontSize(18).text("Answer review", margin, y);
  y += 24;

  questions.forEach((question, index) => {
    const answer = answers[index];
    const chosen = answer == null || answer < 0 ? undefined : answerText(question, answer);
    const status = answer === question.correct ? "Correct" : chosen ? "Incorrect" : "Time ran out";
    const parts = [
      { text: `${index + 1}. ${question.prompt}`, bold: true },
      ...(question.context ? [{ text: question.context, bold: false }] : []),
      ...(question.interaction?.type === "data" ? question.interaction.table.map(row => ({ text: row.join("  |  "), bold: false })) : []),
      { text: `${question.topic}  ·  ${status}`, bold: false },
      { text: `Your answer: ${chosen ?? "Time ran out"}`, bold: false },
      ...(answer !== question.correct ? [{ text: `Correct answer: ${answerText(question, question.correct)}`, bold: false }] : []),
      { text: question.explanation, bold: false },
    ].map((part) => {
      doc.setFont("helvetica", part.bold ? "bold" : "normal").setFontSize(part.bold ? 11 : 10);
      return { ...part, lines: doc.splitTextToSize(part.text, textWidth) as string[] };
    });
    const blockHeight = parts.reduce((sum, part) => sum + part.lines.length * 14 + 3, 0) + 24;
    // Keep a question with its answer and explanation whenever it fits on a fresh page.
    if (y + blockHeight > height - margin && y > 78) nextPage();
    for (const part of parts) {
      for (const line of part.lines) {
        if (y > height - margin) nextPage();
        doc.setFont("helvetica", part.bold ? "bold" : "normal").setFontSize(part.bold ? 11 : 10).setTextColor(ink);
        doc.text(line, margin, y);
        y += 14;
      }
      y += 3;
    }
    if (y > height - margin) nextPage();
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(green);
    doc.textWithLink("Read the source", margin, y, { url: question.source.url });
    y += 26;
  });
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor("#53634f");
    doc.text(`${quiz}   ·   ${i} / ${pages}`, width - margin, height - 24, { align: "right" });
  }
  doc.save(`Happy Chameleon - ${quiz} - Results.pdf`);
}
