import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MicOff } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const VOICE_LANG_CODES: Record<string, string> = {
  auto: "",
  en: "en-IN",
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
  kn: "kn-IN",
  bn: "bn-IN",
  mr: "mr-IN",
};

interface SpeechRecognitionType {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onTranscript: (text: string) => void;
}

export function VoiceModal({ open, onClose, onTranscript }: Props) {
  const [interim, setInterim] = useState("");
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t, language } = useLanguage();

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      alert(t("voiceNotSupported"));
      onClose();
      return;
    }

    const recognition: SpeechRecognitionType = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = VOICE_LANG_CODES[language] ?? "";

    const resetSilenceTimer = () => {
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => {
        recognition.stop();
      }, 3000);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      resetSilenceTimer();
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) onTranscript(finalTranscript);
      setInterim(interimTranscript);
    };

    recognition.onerror = () => stopRecognition();
    recognition.onend = () => {
      setInterim("");
      onClose();
    };

    recognitionRef.current = recognition;
    recognition.start();
    resetSilenceTimer();

    return () => {
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      recognitionRef.current?.stop();
    };
  }, [open, onTranscript, onClose, stopRecognition, t, language]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/90 backdrop-blur-md"
          onClick={stopRecognition}
        >
          {/* Pulse rings */}
          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.6, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-36 h-36 rounded-full border-2 border-primary/40"
            />
            <motion.div
              animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0, 0.2] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              className="absolute w-28 h-28 rounded-full border border-primary/30"
            />
            {/* Center mic button */}
            <motion.button
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-20 h-20 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30"
              onClick={stopRecognition}
            >
              <MicOff className="h-8 w-8 text-primary-foreground" />
            </motion.button>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 text-lg font-heading text-primary font-semibold"
          >
            {t("listening")}
          </motion.p>

          {interim && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              className="mt-3 text-sm text-muted-foreground max-w-xs text-center font-body"
            >
              {interim}
            </motion.p>
          )}

          <p className="mt-4 text-xs text-muted-foreground/60 font-body">{t("tapToStop")}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
