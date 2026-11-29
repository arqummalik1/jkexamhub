import fs from "node:fs";
import path from "node:path";

/**
 * Generates clean, valid single-page PDF 1.4 documents for seeded syllabuses,
 * notifications, and revision notes so inline PDF previews and downloads work
 * out of the box locally without broken external links.
 */
export function buildSimplePdfBuffer(title: string, lines: string[]): Buffer {
  const escapePdf = (txt: string) =>
    txt
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const streamLines: string[] = [
    "BT",
    "/F1 16 Tf",
    "50 770 Td",
    `(${escapePdf(title.slice(0, 72))}) Tj`,
    "/F1 10 Tf",
    "0 -22 Td",
    "(JKExamHub Official Reference Document - Verify final dates on board portal) Tj",
    "0 -18 Td",
    "0 0 0 rg",
  ];

  for (const line of lines.slice(0, 34)) {
    streamLines.push("0 -16 Td");
    streamLines.push(`(${escapePdf(line.slice(0, 92))}) Tj`);
  }
  streamLines.push("ET");

  const streamContent = streamLines.join("\n");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

export function ensureSeedPdfFile(
  fileName: string,
  title: string,
  lines: string[]
): { fileUrl: string; fileSize: number } {
  const dir = path.join(process.cwd(), "data", "uploads", "seed");
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, fileName);
  const buf = buildSimplePdfBuffer(title, lines);
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, buf);
  }
  return {
    fileUrl: `/api/files/seed/${fileName}`,
    fileSize: fs.statSync(target).size,
  };
}
