import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { Globe } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as LanguageCode)}>
      <SelectTrigger className="w-[170px] border-primary/30 bg-secondary text-foreground font-body text-sm">
        <Globe className="mr-2 h-4 w-4 text-primary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-card border-primary/20">
        {LANGUAGES.map((lang) => (
          <SelectItem key={lang.code} value={lang.code} className="font-body text-sm">
            {lang.nativeLabel} ({lang.label})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
