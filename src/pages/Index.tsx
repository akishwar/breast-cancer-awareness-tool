import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, Mic } from "lucide-react";
import { JusticeLogo } from "@/components/JusticeLogo";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LanguageSelector } from "@/components/LanguageSelector";
import { VoiceModal } from "@/components/VoiceModal";
import { PdfUploader } from "@/components/PdfUploader";
import { AnalysisResults } from "@/components/AnalysisResults";
import { CaseChatbot } from "@/components/CaseChatbot";
import { useToast } from "@/hooks/use-toast";
import { LANGUAGE_MAP } from "@/lib/languages";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LegalAnalysis, EvidenceStatus } from "@/lib/types";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are an expert AI legal assistant specialized in Indian law. You help common citizens, including those from poverty-line backgrounds, understand legal matters in simple, easy-to-understand language.

When analyzing a legal case or query, you MUST respond with a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "caseSummary": "A simple, easy-to-understand summary of the case in 3-5 sentences. Use language a non-educated person can understand.",
  "caseType": "One of: Criminal, Civil, Constitutional, Family, Property, Consumer, Labour, Tax, Environmental, Cyber Crime, or Other",
  "applicableLaws": [
    {"act": "Name of the Act", "section": "Relevant section number", "description": "What this section means in simple language"}
  ],
  "courtHierarchy": "Which court handles this type of case and the hierarchy (e.g., District Court → High Court → Supreme Court)",
  "appealGuidance": "Step-by-step guidance on how to appeal if needed, in simple language",
  "bailGuidance": "Information about bail eligibility and process, or 'Not applicable' if not a criminal matter",
  "writPetition": "Information about writ petition options if constitutional rights are involved, or 'Not applicable'",
  "requiredDocuments": ["List of documents generally needed for this type of case"],
  "riskLevel": "Low, Medium, or High - based on case complexity and potential consequences",
  "winProbability": A number between 0 and 100 representing the estimated probability of winning this case. Consider the strength of the legal position, applicable laws, evidence situation, and typical outcomes in Indian courts for similar cases. Be realistic and conservative in your estimate.,
  "keyAdvice": "The single most important piece of advice for the person in 1-2 sentences"
}

IMPORTANT RULES:
- Keep language extremely simple - imagine explaining to someone who has never been to school
- Focus on practical, actionable guidance
- Never give illegal advice
- Always emphasize consulting a real lawyer for specific situations
- For winProbability: be realistic. If evidence is against the person, lower the probability. If the law strongly supports them, raise it. Typical range: 30-85%.
- Output ONLY the JSON object, nothing else`;

const VOICE_LANG_CODES: Record<string, string> = {
  en: "en-IN", hi: "hi-IN", ta: "ta-IN", te: "te-IN",
  kn: "kn-IN", bn: "bn-IN", mr: "mr-IN",
};

const EVIDENCE_OPTIONS: { value: EvidenceStatus; labelKey: string }[] = [
  { value: "no", labelKey: "evidenceNo" },
  { value: "yes", labelKey: "evidenceYes" },
  { value: "not_sure", labelKey: "evidenceNotSure" },
];

export default function Index() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LegalAnalysis | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [evidence, setEvidence] = useState<EvidenceStatus>("not_sure");
  const { toast } = useToast();
  const { language, t } = useLanguage();

  const analyze = useCallback(async () => {
    if (!text.trim()) {
      toast({ title: t("enterCaseDetails"), description: t("enterCaseDescription"), variant: "destructive" });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const langName = LANGUAGE_MAP[language] || "auto";
      const languageInstruction = langName && langName !== "auto"
        ? `\n\nCRITICAL LANGUAGE INSTRUCTION: You MUST write ALL values in the JSON response in ${langName} language. This includes caseSummary, caseType, applicableLaws descriptions, courtHierarchy, appealGuidance, bailGuidance, writPetition, requiredDocuments, and keyAdvice. Every single text field MUST be in ${langName}. Do NOT use English for any field value.`
        : `\n\nDetect the language of the user's input and respond with ALL JSON field values in that same language.`;

      const evidenceContext =
        evidence === "yes"
          ? "\n\nIMPORTANT CONTEXT: The user indicates there IS evidence against them. Factor this into the winProbability — lower the win probability accordingly (typically 20-50% range when evidence exists against the person)."
          : evidence === "no"
            ? "\n\nIMPORTANT CONTEXT: The user indicates there is NO evidence against them. This strengthens their position — adjust winProbability higher accordingly (typically 60-85% range when no evidence exists against the person)."
            : "\n\nIMPORTANT CONTEXT: The user is NOT SURE whether there is evidence against them. Use a moderate estimate for winProbability (typically 40-65% range when evidence situation is unclear).";

      const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT + languageInstruction + evidenceContext }],
          },
          contents: [
            { role: "user", parts: [{ text: `Analyze this legal matter:\n\n${text.trim()}` }] },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 4096,
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Gemini API error:", response.status, errText);
        throw new Error("AI analysis failed. Please try again.");
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) throw new Error("No response from AI");

      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed = JSON.parse(cleaned) as LegalAnalysis;
      setResult(parsed);

    } catch (err: any) {
      console.error("Analysis error:", err);
      toast({ title: t("analysisFailed"), description: err.message || t("tryAgain"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [text, language, evidence, toast, t]);

  const handleVoiceTranscript = useCallback((transcript: string) => {
    setText((prev) => (prev ? prev + " " + transcript : transcript));
  }, []);

  const handlePdfExtract = useCallback((extracted: string) => {
    setText(extracted);
    toast({ title: t("pdfExtracted"), description: t("pdfExtractedDesc") });
  }, [toast, t]);

  const speakResult = useCallback(() => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!result) return;
    const langCode = VOICE_LANG_CODES[language] || "en-IN";
    const utterance = new SpeechSynthesisUtterance(
      `${result.caseSummary}. ${result.caseType}. ${result.riskLevel}. ${result.keyAdvice}`
    );
    utterance.lang = langCode;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [result, speaking, language]);

  return (
    <div className="min-h-screen bg-background relative">
      <div className="legal-watermark" aria-hidden="true" />

      {/* Voice Modal */}
      <VoiceModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onTranscript={handleVoiceTranscript}
      />

      {/* Header */}
      <header className="border-b border-border/40 bg-card/60 backdrop-blur-md sticky top-0 z-50">
        <div className="container max-w-[720px] mx-auto flex items-center justify-between py-2.5 px-4">
          <div className="flex items-center gap-2.5">
            <JusticeLogo size={32} />
            <div>
              <h1 className="font-heading text-base font-bold text-foreground leading-tight">
                <span className="gold-shimmer">{t("appTitle")}</span>
              </h1>
              <p className="text-[10px] text-muted-foreground font-body leading-tight">{t("appTagline")}</p>
            </div>
          </div>
          <LanguageSelector />
        </div>
      </header>

      <main className="container max-w-[720px] mx-auto px-4 py-5 space-y-5 relative z-10">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-1.5"
        >
          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground leading-tight">
            {t("heroTitle1")}<span className="text-primary">{t("heroTitle2")}</span>
          </h2>
          <p className="text-muted-foreground font-body text-xs max-w-lg mx-auto">
            {t("heroDescription")}
          </p>
        </motion.section>

        {/* Input Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3 p-4 rounded-xl bg-card/70 backdrop-blur-sm gold-border-glow"
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <PdfUploader onExtract={handlePdfExtract} disabled={loading} />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={() => setVoiceOpen(true)}
                disabled={loading}
                className="rounded-full h-10 w-10 p-0 bg-primary hover:bg-primary/90 transition-all"
              >
                <Mic className="h-4 w-4 text-primary-foreground" />
              </Button>
              {result && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={speakResult}
                  className="text-primary hover:bg-primary/10 h-10 w-10"
                  title={speaking ? t("stopReading") : t("readAloud")}
                >
                  {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </div>

          <Textarea
            placeholder={t("textareaPlaceholder")}
            className="min-h-[155px] max-h-[250px] bg-secondary/80 border-border text-foreground placeholder:text-muted-foreground font-body text-sm resize-y rounded-lg"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={loading}
          />

          {/* Evidence Against Me */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-heading text-muted-foreground">{t("evidenceLabel")}</span>
            <div className="flex gap-1.5">
              {EVIDENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEvidence(opt.value)}
                  disabled={loading}
                  className={`px-3 py-1.5 rounded-full text-xs font-body transition-all duration-200 border ${evidence === opt.value
                    ? opt.value === "yes"
                      ? "bg-red-500/20 border-red-500/50 text-red-400"
                      : opt.value === "no"
                        ? "bg-green-500/20 border-green-500/50 text-green-400"
                        : "bg-amber-500/20 border-amber-500/50 text-amber-400"
                    : "bg-secondary/50 border-border text-muted-foreground hover:border-primary/30"
                    }`}
                >
                  {t(opt.labelKey as any)}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={analyze}
            disabled={loading || !text.trim()}
            className="w-full h-[46px] text-sm font-heading font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-[10px] transition-all duration-200"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⚖</span> {t("analyzing")}
              </span>
            ) : (
              t("analyzeCase")
            )}
          </Button>
        </motion.section>

        {/* Results */}
        {result && <AnalysisResults data={result} />}

        {/* AI Chatbot for follow-up questions */}
        {result && <CaseChatbot analysis={result} />}

        {/* Footer */}
        <footer className="text-center text-[10px] text-muted-foreground pb-4 space-y-0.5">
          <p>{t("footerLine1")}</p>
          <p>{t("footerLine2")}</p>
        </footer>
      </main>
    </div>
  );
}
