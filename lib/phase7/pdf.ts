/**
 * Pure TypeScript PDF 1.4 Generator for PKM CORPORATIONS Business Quotations.
 *
 * Zero external binary dependencies — runs safely on Node.js, Next.js App Router
 * API routes, and Vercel serverless functions.
 *
 * Business rule: Generates a formal quotation document ONLY — explicitly states
 * that it is NOT a payment request or tax invoice.
 */

export interface QuotationPdfData {
  referenceCode: string;
  title: string;
  divisionName: string;
  statusLabel: string;
  issuedDate: string;
  validUntil: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  customerCompany: string | null;
  currencyCode: string;
  lines: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discountAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  grandTotal: number;
  customerNotes: string | null;
  termsAndConditions: string | null;
}

function pdfEscape(input: string): string {
  // Strip non-ASCII chars for standard Type1 Helvetica encoding compatibility
  const ascii = input
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ascii
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = text.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length <= maxChars) {
      line = (line + " " + w).trim();
    } else {
      if (line) out.push(line);
      line = w.length > maxChars ? w.slice(0, maxChars) : w;
    }
  }
  if (line) out.push(line);
  return out;
}

function fmtMoney(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildQuotationPdf(data: QuotationPdfData): Buffer {
  // A4 in PDF points: 595 x 842
  const W = 595;
  const H = 842;
  const M = 42;
  const ops: string[] = [];

  const rect = (x: number, y: number, w: number, h: number, r: number, g: number, b: number) => {
    ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x} ${y} ${w} ${h} re f`);
  };
  const strokeLine = (x1: number, y1: number, x2: number, y2: number, r: number, g: number, b: number, lw = 0.75) => {
    ops.push(`${lw} w ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${x1} ${y1} m ${x2} ${y2} l S`);
  };
  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: "F1" | "F2" = "F1",
    r = 0.06,
    g = 0.11,
    b = 0.2
  ) => {
    ops.push(
      `BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x} ${y} Tm (${pdfEscape(text)}) Tj ET`
    );
  };

  // Top Midnight Navy Header Banner (#101C32) + Gold Accent Line (#D7AD63)
  rect(0, H - 104, W, 104, 0.063, 0.11, 0.196);
  rect(0, H - 108, W, 4, 0.843, 0.678, 0.388);

  drawText("PKM CORPORATIONS", M, H - 46, 20, "F2", 1, 1, 1);
  drawText("ONE BRAND. MULTIPLE SOLUTIONS.", M, H - 64, 8.5, "F2", 0.957, 0.78, 0.42);
  drawText(
    `${data.divisionName} | Bengaluru, Karnataka, India`,
    M,
    H - 84,
    9,
    "F1",
    0.776,
    0.808,
    0.851
  );

  drawText("QUOTATION", W - M - 110, H - 46, 15, "F2", 0.957, 0.78, 0.42);
  drawText(data.referenceCode, W - M - 145, H - 66, 9, "F2", 1, 1, 1);
  drawText(`Status: ${data.statusLabel}`, W - M - 145, H - 82, 8.5, "F1", 0.776, 0.808, 0.851);

  let y = H - 138;

  // Title
  drawText(data.title, M, y, 14, "F2", 0.063, 0.11, 0.196);
  y -= 24;

  // Customer / Document Meta Box
  rect(M, y - 68, W - 2 * M, 76, 0.96, 0.97, 0.985);
  strokeLine(M, y + 8, W - M, y + 8, 0.886, 0.91, 0.941);
  strokeLine(M, y - 68, W - M, y - 68, 0.886, 0.91, 0.941);

  drawText("PREPARED FOR", M + 12, y - 8, 7.5, "F2", 0.32, 0.38, 0.47);
  drawText(data.customerName, M + 12, y - 22, 10.5, "F2", 0.063, 0.11, 0.196);
  if (data.customerCompany) {
    drawText(data.customerCompany, M + 12, y - 36, 9, "F1", 0.25, 0.31, 0.4);
  }
  drawText(data.customerEmail, M + 12, y - 50, 8.5, "F1", 0.32, 0.38, 0.47);
  if (data.customerPhone) {
    drawText(data.customerPhone, M + 12, y - 62, 8.5, "F1", 0.32, 0.38, 0.47);
  }

  const col2 = W - M - 175;
  drawText("QUOTATION DETAILS", col2, y - 8, 7.5, "F2", 0.32, 0.38, 0.47);
  drawText(`Issued: ${data.issuedDate}`, col2, y - 24, 9, "F1", 0.063, 0.11, 0.196);
  drawText(
    `Valid Until: ${data.validUntil ?? "Confirm on enquiry"}`,
    col2,
    y - 38,
    9,
    "F1",
    0.063,
    0.11,
    0.196
  );
  drawText(`Currency: ${data.currencyCode}`, col2, y - 52, 9, "F1", 0.063, 0.11, 0.196);

  y -= 98;

  // Line Items Table Header
  rect(M, y - 20, W - 2 * M, 22, 0.063, 0.11, 0.196);
  drawText("DESCRIPTION", M + 8, y - 13, 8, "F2", 1, 1, 1);
  drawText("QTY", 335, y - 13, 8, "F2", 1, 1, 1);
  drawText("UNIT", 380, y - 13, 8, "F2", 1, 1, 1);
  drawText("UNIT PRICE", 425, y - 13, 8, "F2", 1, 1, 1);
  drawText("TOTAL", 500, y - 13, 8, "F2", 1, 1, 1);
  y -= 24;

  // Line Items (single-page safe limit with truncation note if >18)
  const visibleLines = data.lines.slice(0, 18);
  visibleLines.forEach((line, idx) => {
    const descLines = wrapText(line.description, 44).slice(0, 2);
    const rowH = Math.max(20, descLines.length * 12 + 8);
    if (y - rowH < 175) return;
    if (idx % 2 === 1) {
      rect(M, y - rowH, W - 2 * M, rowH, 0.975, 0.98, 0.99);
    }
    descLines.forEach((dl, di) => {
      drawText(dl, M + 8, y - 13 - di * 11, 8.5, "F1", 0.1, 0.15, 0.23);
    });
    drawText(String(line.quantity), 335, y - 13, 8.5, "F1", 0.1, 0.15, 0.23);
    drawText(line.unit.slice(0, 10), 380, y - 13, 8.5, "F1", 0.1, 0.15, 0.23);
    drawText(fmtMoney(line.unitPrice, ""), 425, y - 13, 8.5, "F1", 0.1, 0.15, 0.23);
    drawText(fmtMoney(line.lineTotal, ""), 500, y - 13, 8.5, "F2", 0.063, 0.11, 0.196);
    strokeLine(M, y - rowH, W - M, y - rowH, 0.886, 0.91, 0.941, 0.5);
    y -= rowH;
  });

  if (data.lines.length > 18) {
    drawText(
      `(+${data.lines.length - 18} additional line items shown in online portal)`,
      M + 8,
      y - 12,
      8,
      "F1",
      0.4,
      0.45,
      0.52
    );
    y -= 18;
  }

  // Totals Summary Box
  y -= 12;
  const tx = 355;
  const tw = W - M - tx;
  drawText("Subtotal", tx, y, 9, "F1", 0.32, 0.38, 0.47);
  drawText(fmtMoney(data.subtotal, data.currencyCode), tx + 100, y, 9, "F2", 0.063, 0.11, 0.196);
  y -= 16;

  if (data.discountAmount > 0) {
    drawText("Discount", tx, y, 9, "F1", 0.32, 0.38, 0.47);
    drawText(`- ${fmtMoney(data.discountAmount, data.currencyCode)}`, tx + 100, y, 9, "F1", 0.1, 0.45, 0.25);
    y -= 16;
  }

  drawText(`Tax (${data.taxRatePercent}%)`, tx, y, 9, "F1", 0.32, 0.38, 0.47);
  drawText(fmtMoney(data.taxAmount, data.currencyCode), tx + 100, y, 9, "F1", 0.063, 0.11, 0.196);
  y -= 24;

  rect(tx - 8, y - 6, tw + 8, 26, 0.063, 0.11, 0.196);
  drawText("GRAND TOTAL", tx, y + 3, 9.5, "F2", 0.957, 0.78, 0.42);
  drawText(fmtMoney(data.grandTotal, data.currencyCode), tx + 96, y + 3, 10, "F2", 1, 1, 1);
  y -= 28;

  // Notes & Terms
  if (data.customerNotes && y > 110) {
    drawText("NOTES", M, y, 8, "F2", 0.063, 0.11, 0.196);
    y -= 13;
    for (const ln of wrapText(data.customerNotes, 95).slice(0, 3)) {
      drawText(ln, M, y, 8, "F1", 0.25, 0.31, 0.4);
      y -= 11;
    }
    y -= 6;
  }

  if (data.termsAndConditions && y > 85) {
    drawText("TERMS & CONDITIONS", M, y, 8, "F2", 0.063, 0.11, 0.196);
    y -= 13;
    for (const ln of wrapText(data.termsAndConditions, 95).slice(0, 4)) {
      drawText(ln, M, y, 7.5, "F1", 0.32, 0.38, 0.47);
      y -= 10;
    }
  }

  // Footer Disclaimer (strict no-payment policy)
  strokeLine(M, 52, W - M, 52, 0.843, 0.678, 0.388, 1);
  drawText(
    "This is a formal business quotation - NOT a payment request or online checkout invoice.",
    M,
    38,
    7.5,
    "F2",
    0.063,
    0.11,
    0.196
  );
  drawText(
    "Please contact PKM CORPORATIONS directly to confirm scope, terms, and next steps.",
    M,
    26,
    7.5,
    "F1",
    0.35,
    0.42,
    0.5
  );

  const stream = ops.join("\n");
  const streamLen = Buffer.byteLength(stream, "utf8");

  const objects: string[] = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj`,
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
    `6 0 obj << /Length ${streamLen} >> stream\n${stream}\nendstream endobj`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj + "\n";
  }
  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
