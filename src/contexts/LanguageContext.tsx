import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { getTranslation, type TranslationKey } from "@/lib/translations";
import type { LanguageCode } from "@/lib/languages";

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>("en");

  const t = useCallback(
    (key: TranslationKey) => {
      const lang = language === "auto" ? "en" : language;
      return getTranslation(lang, key);
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
