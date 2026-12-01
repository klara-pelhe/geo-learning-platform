export type KeyPoint = {
  label: string;
  concepts: RegExp[];
};

export function keyPoint(label: string, ...concepts: [RegExp, ...RegExp[]]): KeyPoint {
  return { label, concepts };
}

// Only combine concepts in the same statement. Skip actions the learner explicitly rules out.
const negatedAction = /\b(?:never|skip|ignore|avoid|(?:do|would|should|will|did)(?:n't| not)|won't)\s+(?:bother\s+)?(?:check|compar|inspect|look|test|review|track|measur|us(?:e|ing)|monitor|verif|repeat|record)\w*\b[^,]*/g;

export function scoreResponse(answer: string, rubric: readonly KeyPoint[]) {
  const sentences = answer
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[-‐‑–—]/g, " ")
    .split(/[.!?;\n]+|\b(?:instead|however)\b/)
    .map((sentence) => sentence.replace(negatedAction, ""));
  const points = rubric.map(({ label, concepts }) => ({
    label,
    matched: sentences.some((sentence) => concepts.every((concept) => concept.test(sentence))),
  }));
  return { points, earned: points.filter((point) => point.matched).length, possible: points.length };
}
