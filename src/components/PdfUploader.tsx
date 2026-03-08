import { Upload, FileText } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import * as pdfjsLib from "pdfjs-dist";
import { createWorker } from "tesseract.js";

// Use CDN-hosted worker to avoid Vite bundling issues with pdfjs-dist v4
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_PAGES_FOR_OCR = 10;

/**
 * Map app language codes to Tesseract.js language codes.
 */
const TESSERACT_LANG_MAP: Record<string, string> = {
  en: "eng",
  hi: "hin",
  ta: "tam",
  te: "tel",
  kn: "kan",
  bn: "ben",
  mr: "mar",
};

/**
 * Detect the document script from extracted (possibly garbled) text.
 * Returns the best Tesseract language code based on Unicode character ranges.
 */
function detectDocumentScript(text: string): string | null {
  const scriptCounts: { lang: string; count: number }[] = [
    { lang: "tam", count: (text.match(/[\u0B80-\u0BFF]/gu) ?? []).length },
    { lang: "tel", count: (text.match(/[\u0C00-\u0C7F]/gu) ?? []).length },
    { lang: "kan", count: (text.match(/[\u0C80-\u0CFF]/gu) ?? []).length },
    { lang: "ben", count: (text.match(/[\u0980-\u09FF]/gu) ?? []).length },
    // Devanagari covers both Hindi and Marathi
    { lang: "hin", count: (text.match(/[\u0900-\u097F]/gu) ?? []).length },
  ];

  scriptCounts.sort((a, b) => b.count - a.count);

  // At least 5 characters in a script to consider it detected
  if (scriptCounts[0].count >= 5) {
    return scriptCounts[0].lang;
  }

  return null;
}

/**
 * Determine the best Tesseract language(s) to use for OCR.
 * Combines multiple strategies: script detection, UI language, and english fallback.
 */
function getOcrLanguage(
  extractedText: string,
  uiLanguage: string
): string {
  // 1. Try to detect script from the pdfjs-extracted text
  const detectedLang = detectDocumentScript(extractedText);

  if (detectedLang) {
    // If Devanagari detected and UI is Marathi, prefer "mar"
    if (detectedLang === "hin" && uiLanguage === "mr") {
      return "mar+hin+eng";
    }
    // Use detected language + english for mixed-script support
    return `${detectedLang}+eng`;
  }

  // 2. If no Indic script detected, use UI language (user knows their doc language)
  const uiTessLang = TESSERACT_LANG_MAP[uiLanguage];
  if (uiTessLang && uiTessLang !== "eng") {
    return `${uiTessLang}+eng`;
  }

  // 3. If UI is English or auto, try common Indian languages
  if (uiLanguage === "auto") {
    return "eng+hin+tam";
  }

  return "eng";
}

/** Returns true if text looks garbled (legacy font encoding / scanned) */
function isGarbageText(text: string): boolean {
  if (!text || text.length < 20) return true;
  const meaningful = (text.match(/[\p{L}\p{N}]/gu) ?? []).length;
  const total = text.replace(/\s/g, "").length;
  if (total === 0) return true;
  if (meaningful / total < 0.25) return true;

  // Detect garbled Indic scripts (legacy font encoding)
  const indicChars = (text.match(/[\u0900-\u0D7F]/gu) ?? []);
  if (indicChars.length > 20) {
    const freq = new Map<string, number>();
    for (const c of indicChars) {
      freq.set(c, (freq.get(c) || 0) + 1);
    }
    const maxFreq = Math.max(...freq.values());
    if (maxFreq / indicChars.length > 0.25) return true;
    if (freq.size < 10 && indicChars.length > 50) return true;
  }

  return false;
}

/** Render a PDF page to a canvas and return it as a Blob for Tesseract */
async function renderPageToBlob(
  page: pdfjsLib.PDFPageProxy,
  scale = 2.0
): Promise<Blob> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
      "image/png"
    );
  });
  canvas.remove();
  return blob;
}

/**
 * OCR all pages using Tesseract.js — runs entirely in-browser, 100% free,
 * no API keys or quota limits. Supports all 7 app languages.
 */
async function tesseractOcrPdf(
  pdf: pdfjsLib.PDFDocumentProxy,
  tessLang: string,
  onProgress: (msg: string) => void
): Promise<string> {
  const numPages = Math.min(pdf.numPages, MAX_PAGES_FOR_OCR);

  onProgress(`Loading OCR engine (${tessLang})...`);
  console.log(`[OCR] Creating Tesseract worker for language: ${tessLang}`);

  const worker = await createWorker(tessLang, undefined, {
    logger: (m) => {
      if (m.status === "recognizing text") {
        const pct = Math.round((m.progress ?? 0) * 100);
        onProgress(`OCR in progress... ${pct}%`);
      }
    },
  });

  const allText: string[] = [];

  try {
    for (let i = 1; i <= numPages; i++) {
      onProgress(`Rendering page ${i} / ${numPages}...`);
      const page = await pdf.getPage(i);
      const blob = await renderPageToBlob(page);
      console.log(`[OCR] Page ${i}: image size = ${(blob.size / 1024).toFixed(1)} KB`);

      onProgress(`Reading page ${i} / ${numPages}...`);
      const result = await worker.recognize(blob);
      const pageText = result.data.text.trim();
      console.log(`[OCR] Page ${i}: extracted ${pageText.length} characters`);

      if (pageText) {
        allText.push(pageText);
      }
    }
  } finally {
    await worker.terminate();
  }

  return allText.join("\n\n");
}

interface Props {
  onExtract: (text: string) => void;
  disabled?: boolean;
}

export function PdfUploader({ onExtract, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const { t, language } = useLanguage();

  const handleFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      alert(t("invalidFileType"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      alert(t("fileTooLarge"));
      return;
    }

    setLoading(true);
    setStatus("");
    setFileName(file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
        useSystemFonts: true,
        cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
        cMapPacked: true,
      }).promise;

      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        let pageText = "";
        let lastX: number | null = null;
        let lastWidth = 0;
        for (const item of content.items as any[]) {
          if (!item.str) continue;
          if (item.hasEOL) {
            pageText += item.str + "\n";
            lastX = null;
          } else {
            const x = item.transform?.[4];
            if (lastX !== null && x !== undefined && x > lastX + lastWidth + 1) {
              pageText += " ";
            }
            pageText += item.str;
            lastX = x ?? null;
            lastWidth = item.width ?? 0;
          }
        }
        fullText += pageText + "\n\n";
      }
      const trimmed = fullText.trim();

      // --- Step 2: if text is garbled/empty, use Tesseract.js OCR ---
      if (isGarbageText(trimmed)) {
        // Auto-detect the document language from the garbled text + UI language
        const ocrLang = getOcrLanguage(trimmed, language);
        setStatus(`Legacy font detected — reading with OCR (${ocrLang})...`);
        console.log(`[PDF] Garbled text detected. Script detection chose: ${ocrLang}`);

        const ocrText = await tesseractOcrPdf(pdf, ocrLang, setStatus);

        if (!ocrText || ocrText.length < 10) {
          // If OCR failed with detected language, try a second attempt with a different language
          if (!ocrLang.includes("hin") && !ocrLang.includes("tam")) {
            setStatus("Retrying with Hindi+Tamil+English...");
            const retryText = await tesseractOcrPdf(pdf, "hin+tam+eng", setStatus);
            if (retryText && retryText.length >= 10) {
              onExtract(retryText);
              return;
            }
          }
          alert(t("pdfExtractionFailed"));
          return;
        }
        onExtract(ocrText);
      } else {
        onExtract(trimmed);
      }
    } catch (err) {
      console.error("PDF extraction failed:", err);
      alert(t("pdfExtractionFailed"));
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          if (inputRef.current) inputRef.current.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || loading}
        className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary font-body text-sm"
      >
        {loading ? (
          <span className="animate-spin mr-2">⏳</span>
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        {loading ? (status || t("extracting")) : t("uploadPdf")}
      </Button>
      {fileName && !loading && (
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <FileText className="h-3 w-3" /> {fileName}
        </span>
      )}
    </div>
  );
}
