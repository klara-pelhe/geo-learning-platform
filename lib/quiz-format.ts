export type Interaction =
  | { type: "boolean" }
  | { type: "multiple"; count: number }
  | { type: "order" }
  | { type: "match"; labels: string[] }
  | { type: "data"; table: string[][] };

export type QuizItem = {
  options: string[];
  interaction?: Interaction;
  context?: string;
};

export function instruction({ interaction: mode }: QuizItem) {
  switch (mode?.type) {
    case "multiple": return `Select ${mode.count} answers.`;
    case "order": return "Choose the steps in order. Tap a step again to remove it.";
    case "match": return "Choose one definition for each term.";
    case "boolean": return "True or false?";
    default: return "Choose one answer.";
  }
}

// Keep persisted single answers zero-based. For compound answers each digit
// is a one-based choice, so order and leading zero indices survive storage.
export function encodeChoices(indices: number[]) {
  return Number(indices.map(i => i + 1).join(""));
}

export function decodeChoices(code: number) {
  return code < 0 ? [] : String(code).split("").map(digit => Number(digit) - 1);
}

export function isCompound(mode?: Interaction) {
  return mode?.type === "multiple" || mode?.type === "order" || mode?.type === "match";
}

export function validResponse(item: QuizItem, code: number) {
  if (!Number.isInteger(code) || code < 0) return false;
  const mode = item.interaction;
  if (!isCompound(mode)) return code < item.options.length;
  const parts = decodeChoices(code);
  const multiple = mode?.type === "multiple";
  return parts.length === (multiple ? mode.count : item.options.length)
    && new Set(parts).size === parts.length
    && parts.every((v, i) => v >= 0 && v < item.options.length && (!multiple || !i || v > parts[i - 1]));
}

export function answerText(item: QuizItem, code: number) {
  if (!validResponse(item, code)) return "No answer";
  const mode = item.interaction;
  if (!isCompound(mode)) return item.options[code];
  return decodeChoices(code).map((v, i) => {
    const text = item.options[v];
    if (mode?.type === "match") return mode.labels[i] + " - " + text;
    return mode?.type === "order" ? `${i + 1}. ${text}` : text;
  }).join(" / ");
}

export function extraTime(item: QuizItem) {
  return isCompound(item.interaction) || item.interaction?.type === "data" ? 2 : 1;
}

// Stable per attempt, while scoring always uses original indices.
export function displayOrder(item: QuizItem, seed: string) {
  const order = item.options.map((_, i) => i);
  if (item.interaction?.type === "boolean") return order;
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  for (let i = order.length - 1; i > 0; i--) {
    state = Math.imul(state ^ (state >>> 16), 0x45d9f3b);
    const j = (state >>> 0) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
