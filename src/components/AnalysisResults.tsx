import { useState } from "react";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Scale,
  BookOpen,
  Building2,
  ArrowUpRight,
  Shield,
  FileCheck,
  AlertTriangle,
  Target,
  Lightbulb,
  Gavel,
  Download,
  Volume2,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { LegalAnalysis } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { NearbyLawyers } from "./NearbyLawyers";

interface Props {
  data: LegalAnalysis;
}

const VOICE_LANG_CODES: Record<string, string> = {
  en: "en-IN", hi: "hi-IN", ta: "ta-IN", te: "te-IN",
  kn: "kn-IN", bn: "bn-IN", mr: "mr-IN",
};

export function AnalysisResults({ data }: Props) {
  const { language, t } = useLanguage();
  const [exportOpen, setExportOpen] = useState(false);

  const riskColors: Record<string, string> = {
    Low: "text-green-400",
    Medium: "text-amber-400",
    High: "text-red-400",
  };

  const riskBg: Record<string, string> = {
    Low: "bg-green-500/10 border-green-500/30",
    Medium: "bg-amber-500/10 border-amber-500/30",
    High: "bg-red-500/10 border-red-500/30",
  };

  const riskLabel = data.riskLevel === "Low" ? t("riskLow")
    : data.riskLevel === "Medium" ? t("riskMedium")
      : t("riskHigh");

  const generateReport = (lang: LanguageCode) => {
    const content = [
      "ARANNEETHI — LEGAL CASE ANALYSIS REPORT",
      "=".repeat(45),
      "",
      `${t("caseType")}: ${data.caseType}`,
      `${t("riskLevel")}: ${data.riskLevel}`,
      `${t("winProbability")}: ${data.winProbability}%`,
      "",
      `--- ${t("caseSummary").toUpperCase()} ---`,
      data.caseSummary,
      "",
      `--- ${t("keyAdvice").toUpperCase()} ---`,
      data.keyAdvice,
      "",
      `--- ${t("courtHierarchy").toUpperCase()} ---`,
      data.courtHierarchy,
      "",
      `--- ${t("appealGuidance").toUpperCase()} ---`,
      data.appealGuidance,
      "",
      `--- ${t("bailGuidance").toUpperCase()} ---`,
      data.bailGuidance,
      "",
      data.writPetition,
      "",
      `--- ${t("applicableLaws").toUpperCase()} ---`,
      ...data.applicableLaws.map(l => `• ${l.act} - Section ${l.section}: ${l.description}`),
      "",
      `--- ${t("requiredDocuments").toUpperCase()} ---`,
      ...data.requiredDocuments.map(d => `• ${d}`),
      "",
      "=".repeat(45),
      t("disclaimerText"),
    ].join("\n");

    const langLabel = LANGUAGES.find(l => l.code === lang)?.label || "English";
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AranNeethi_Legal_Analysis_${langLabel}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  };

  const speakSection = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = VOICE_LANG_CODES[language] || "en-IN";
    window.speechSynthesis.speak(utterance);
  };

  const sections = [
    { id: "summary", icon: Lightbulb, title: t("caseSummary"), content: data.caseSummary },
    { id: "type", icon: Gavel, title: t("caseType"), content: data.caseType },
    {
      id: "laws", icon: BookOpen, title: t("applicableLaws"),
      content: null,
      custom: (
        <div className="space-y-1.5">
          {data.applicableLaws.map((law, i) => (
            <div key={i} className="p-2.5 rounded-md bg-secondary/50 border border-border">
              <span className="text-primary font-semibold text-sm">{law.act}</span>
              <span className="text-muted-foreground text-sm"> — Section {law.section}</span>
              <p className="text-xs text-foreground/80 mt-0.5">{law.description}</p>
            </div>
          ))}
        </div>
      ),
    },
    { id: "court", icon: Building2, title: t("courtHierarchy"), content: data.courtHierarchy },
    { id: "appeal", icon: ArrowUpRight, title: t("appealGuidance"), content: data.appealGuidance },
    { id: "bail", icon: Shield, title: t("bailGuidance"), content: `${data.bailGuidance}\n\n${data.writPetition}` },
    {
      id: "docs", icon: FileCheck, title: t("requiredDocuments"),
      content: null,
      custom: (
        <ul className="list-disc list-inside space-y-0.5 text-foreground/80 text-sm">
          {data.requiredDocuments.map((doc, i) => (
            <li key={i}>{doc}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-3"
    >
      {/* Key Advice Banner */}
      <div className="p-3 rounded-lg gold-border-glow bg-primary/5 flex items-start justify-between gap-2">
        <div className="flex-1">
          <p className="text-primary font-heading text-sm font-semibold flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" /> {t("keyAdvice")}
          </p>
          <p className="text-foreground/90 mt-0.5 text-xs leading-relaxed">{data.keyAdvice}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:bg-primary/10 h-8 w-8 shrink-0"
          onClick={() => speakSection(data.keyAdvice)}
        >
          <Volume2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Risk & Confidence */}
      <div className="flex gap-2.5 flex-wrap">
        <div className={`flex-1 min-w-[120px] p-3 rounded-lg border ${riskBg[data.riskLevel] || riskBg.Medium}`}>
          <div className="flex items-center gap-1.5 mb-1">
            <AlertTriangle className={`h-3.5 w-3.5 ${riskColors[data.riskLevel] || "text-amber-400"}`} />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{t("riskLevel")}</span>
          </div>
          <span className={`text-base font-heading font-bold ${riskColors[data.riskLevel] || "text-amber-400"}`}>
            {riskLabel}
          </span>
        </div>
        <div className={`flex-1 min-w-[120px] p-3 rounded-lg border ${data.winProbability >= 60 ? "border-green-500/30 bg-green-500/10"
            : data.winProbability >= 40 ? "border-amber-500/30 bg-amber-500/10"
              : "border-red-500/30 bg-red-500/10"
          }`}>
          <div className="flex items-center gap-1.5 mb-1">
            <Scale className={`h-3.5 w-3.5 ${data.winProbability >= 60 ? "text-green-400"
                : data.winProbability >= 40 ? "text-amber-400"
                  : "text-red-400"
              }`} />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{t("winProbability")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-base font-heading font-bold ${data.winProbability >= 60 ? "text-green-400"
                : data.winProbability >= 40 ? "text-amber-400"
                  : "text-red-400"
              }`}>{data.winProbability}%</span>
          </div>
          <Progress value={data.winProbability} className="h-1.5 mt-1.5 bg-secondary" />
        </div>
      </div>

      {/* Expandable Sections */}
      <Accordion type="multiple" defaultValue={["summary", "type", "laws"]} className="space-y-1">
        {sections.map((section) => (
          <AccordionItem key={section.id} value={section.id} className="border border-border/60 rounded-lg px-3 bg-card/70 backdrop-blur-sm">
            <AccordionTrigger className="font-heading text-xs text-foreground hover:text-primary hover:no-underline py-2.5">
              <span className="flex items-center gap-1.5">
                <section.icon className="h-3.5 w-3.5 text-primary" />
                {section.title}
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-foreground/80 font-body text-xs leading-relaxed pb-2.5">
              {section.custom || <p className="whitespace-pre-line">{section.content}</p>}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Nearby Lawyers */}
      <NearbyLawyers />

      {/* Disclaimer */}
      <div className="p-2.5 rounded-lg bg-destructive/5 border border-destructive/20 text-[10px] text-muted-foreground">
        <p className="font-semibold text-destructive mb-0.5">{t("disclaimerTitle")}</p>
        <p>{t("disclaimerText")}</p>
      </div>

      {/* Export */}
      <div className="flex justify-center">
        <Button onClick={() => setExportOpen(true)} variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 text-xs gap-1.5">
          <Download className="h-3.5 w-3.5" />
          {t("exportReport")}
        </Button>
      </div>

      {/* Export Language Modal */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-sm text-foreground">{t("selectExportLang")}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {LANGUAGES.filter(l => l.code !== "auto").map((lang) => (
              <Button
                key={lang.code}
                variant="outline"
                className="border-border text-foreground hover:bg-primary/10 hover:text-primary text-xs justify-start gap-2"
                onClick={() => generateReport(lang.code as LanguageCode)}
              >
                {lang.nativeLabel}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
