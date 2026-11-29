import { extractText } from "unpdf";
import { getEnv } from "../env";
import type { FaqItem, KeyDateRow } from "../types";

export interface ExtractedDocumentIntelligence {
  rawTextSnippet: string;
  advtNumber: string | null;
  lastDate: string | null;
  vacancies: string | null;
  qualification: string | null;
  summaryHtml: string;
  excerpt: string;
  keyDates: KeyDateRow[];
  faqs: FaqItem[];
}

function findFirstMatch(text: string, regex: RegExp): string | null {
  const m = text.match(regex);
  return m?.[0]?.replace(/\s+/g, " ").trim() || null;
}

function parseLikelyDate(text: string): { display: string; iso: string | null } | null {
  const datePatterns = [
    /(?:last\s*date|extended\s*(?:up\s*to|till|to)|closing\s*date)[^.\n]{0,50}?(\d{1,2}[-/.]\d{1,2}[-/.]20\d{2})/i,
    /(\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+20\d{2})/i,
  ];

  for (const pat of datePatterns) {
    const m = text.match(pat);
    if (m?.[1]) {
      const display = m[1].trim();
      const parts = display.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})$/);
      if (parts) {
        const iso = `${parts[3]}-${parts[2].padStart(2, "0")}-${parts[1].padStart(2, "0")}T23:59:00+05:30`;
        return { display, iso };
      }
      const parsed = new Date(display);
      if (!Number.isNaN(parsed.getTime())) {
        return { display, iso: parsed.toISOString() };
      }
      return { display, iso: null };
    }
  }
  return null;
}

async function optionalAiEnhance(options: {
  title: string;
  boardName: string;
  textSnippet: string;
}): Promise<{ excerpt?: string; summaryHtml?: string; faqs?: FaqItem[] } | null> {
  const geminiKey = getEnv("GEMINI_API_KEY");
  if (!geminiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Summarize this Jammu & Kashmir exam notice cleanly for students in JSON with keys: excerpt (max 155 chars), summaryHtml (valid clean HTML paragraphs/bullets with <h2> headings, no markdown fences), faqs (array of 2 {question, answer}).\nBoard: ${options.boardName}\nTitle: ${options.title}\nExtracted Text:\n${options.textSnippet.slice(0, 4000)}`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function extractPdfAndBuildIntelligence(options: {
  title: string;
  boardName: string;
  sourceUrl: string;
  pdfBuffer?: Buffer | null;
  htmlTextFallback?: string;
}): Promise<ExtractedDocumentIntelligence> {
  let plainText = options.htmlTextFallback || "";

  if (options.pdfBuffer && options.pdfBuffer.byteLength > 100) {
    try {
      const { text } = await extractText(new Uint8Array(options.pdfBuffer), {
        mergePages: true,
      });
      if (text && text.trim().length > 20) {
        plainText = text.replace(/\s+/g, " ").trim();
      }
    } catch {
      // Keep fallback if PDF is scanned image-only
    }
  }

  const advtNumber = findFirstMatch(
    `${options.title} ${plainText}`,
    /(?:Notification|Advertisement|Advt\.?)\s*(?:No\.?)?\s*\d{1,3}(?:-BOPEE|-PSC|-HC)?\s*(?:of\s*20\d{2}|\/\d{4})?/i
  );

  const vacancies = findFirstMatch(
    `${options.title} ${plainText}`,
    /\b\d{1,4}(?:,\d{3})?\s+(?:posts|vacancies|seats)\b/i
  );

  const qualification = findFirstMatch(
    plainText,
    /(?:10\+2|Matric(?:ulation)?|Graduation|Bachelor'?s\s+Degree|MBBS|B\.Sc\.?\s*Nursing|LLB)/i
  );

  const dateHit = parseLikelyDate(`${options.title} ${plainText}`);
  const snippet = plainText.slice(0, 1200);

  const ai = await optionalAiEnhance({
    title: options.title,
    boardName: options.boardName,
    textSnippet: snippet || options.title,
  });

  const keyDates: KeyDateRow[] = [];
  if (dateHit) {
    keyDates.push({
      label: "Key / Last Date Mentioned",
      date: dateHit.display,
      note: "Verify exact timeline in attached official PDF",
    });
  }

  const excerpt =
    ai?.excerpt ||
    `${options.boardName} official update: ${options.title.slice(0, 118)}. Download the mirrored official PDF & check key instructions.`;

  const summaryHtml =
    ai?.summaryHtml ||
    `<p><strong>${options.boardName}</strong> has released an official notice: <strong>${options.title}</strong>.</p>
<h2>Official Notice Highlights</h2>
<ul>
  <li><strong>Source Authority:</strong> ${options.boardName}</li>
  ${advtNumber ? `<li><strong>Reference / Notification No.:</strong> ${advtNumber}</li>` : ""}
  ${dateHit ? `<li><strong>Detected Key Date:</strong> ${dateHit.display}</li>` : ""}
  <li><strong>Direct Mirror:</strong> The official PDF/document has been mirrored directly on JKExamHub below so you can preview or download it even if the official site experiences heavy traffic.</li>
</ul>
${
  snippet
    ? `<h2>Extracted Document Preview</h2><blockquote>${snippet.slice(0, 520)}${
        snippet.length > 520 ? "..." : ""
      }</blockquote>`
    : ""
}`;

  const faqs: FaqItem[] = ai?.faqs || [
    {
      question: `Where can I download the official PDF for ${options.title.slice(0, 60)}?`,
      answer: `You can download the verified official PDF mirror directly from the Downloads & Attachments section on this page, or view the source notice on ${options.sourceUrl}.`,
    },
  ];

  return {
    rawTextSnippet: snippet,
    advtNumber,
    lastDate: dateHit?.iso || null,
    vacancies,
    qualification,
    summaryHtml,
    excerpt,
    keyDates,
    faqs,
  };
}
