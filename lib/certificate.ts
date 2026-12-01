export const certificateArtwork = "/botanical-certificate.jpg";
export const certificateWidth = 2100;
export const certificateHeight = 1485;

// The same transparent lettering is displayed over the artwork and printed in the PDF.
export function drawCertificateLettering(
  canvas: HTMLCanvasElement, name: string, quiz: string, date: string,
) {
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("Certificate lettering is unavailable");
  const w = canvas.width;
  const h = canvas.height;
  pen.clearRect(0, 0, w, h);
  pen.fillStyle = "#263c2e";
  pen.textAlign = "center";
  pen.textBaseline = "middle";

  const line = (text: string, y: number, size: number, style: string, width: number) => {
    const font = (px: number) => `${style} ${px}px Georgia, "Times New Roman", serif`;
    pen.font = font(size);
    const measured = pen.measureText(text).width;
    if (measured > width * w) pen.font = font(size * width * w / measured);
    pen.fillText(text, w / 2, h * y);
  };
  const rule = (x1: number, x2: number, y: number) => {
    pen.strokeStyle = "#85956a";
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(w * x1, h * y);
    pen.lineTo(w * x2, h * y);
    pen.stroke();
  };
  line("Happy Chameleon", 0.17, 68, "bold", 0.44);
  rule(0.23, 0.32, 0.17);
  rule(0.68, 0.77, 0.17);
  line("Certificate of Completion", 0.305, 125, "italic", 0.81);
  pen.font = "bold 88px Georgia, serif";
  if (name && pen.measureText(name).width > 0.78 * w) {
    // Prefer a word boundary near the middle, including names written without spaces.
    const words = name.split(/\s+/);
    const pieces = words.length > 1 ? words : Array.from(name);
    const joiner = words.length > 1 ? " " : "";
    let split = 1;
    while (split < pieces.length - 1 &&
      pieces.slice(0, split + 1).join(joiner).length <= name.length / 2) split++;
    line(pieces.slice(0, split).join(joiner), 0.418, 91, "bold", 0.78);
    line(pieces.slice(split).join(joiner), 0.485, 91, "bold", 0.78);
  } else {
    line(name || quiz, 0.46, 148, "bold", 0.78);
  }
  rule(0.20, 0.80, 0.535);
  if (name) line(quiz, 0.595, 81, "italic", 0.67);
  if (date) {
    const y = name ? 0.68 : 0.61;
    pen.letterSpacing = "3px";
    line(date.toUpperCase(), y, 43, "bold", 0.36);
    pen.letterSpacing = "0px";
    rule(0.23, 0.31, y);
    rule(0.69, 0.77, y);
  }
}
