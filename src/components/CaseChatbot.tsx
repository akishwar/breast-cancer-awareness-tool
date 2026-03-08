import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X, Bot, User, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANGUAGE_MAP } from "@/lib/languages";
import type { LegalAnalysis } from "@/lib/types";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

interface Props {
    analysis: LegalAnalysis;
}

export function CaseChatbot({ analysis }: Props) {
    const { language, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Focus input when chat opens
    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [open]);

    const buildSystemPrompt = useCallback(() => {
        const langName = LANGUAGE_MAP[language] || "English";
        const langInstruction =
            langName && langName !== "auto"
                ? `You MUST respond ENTIRELY in ${langName} language.`
                : `Detect the language of the user's question and respond in the same language.`;

        return `You are a helpful, friendly AI legal assistant for AranNeethi, an Indian legal guidance platform. You are answering follow-up questions about a legal case that has already been analyzed.

Here is the case analysis context:
- Case Summary: ${analysis.caseSummary}
- Case Type: ${analysis.caseType}
- Risk Level: ${analysis.riskLevel}
- Win Probability: ${analysis.winProbability}%
- Key Advice: ${analysis.keyAdvice}
- Applicable Laws: ${analysis.applicableLaws.map((l) => `${l.act} Section ${l.section}: ${l.description}`).join("; ")}
- Court Hierarchy: ${analysis.courtHierarchy}
- Appeal Guidance: ${analysis.appealGuidance}
- Bail Guidance: ${analysis.bailGuidance}
- Writ Petition: ${analysis.writPetition}
- Required Documents: ${analysis.requiredDocuments.join(", ")}

INSTRUCTIONS:
- Answer ONLY questions related to this specific legal case, Indian law, or general legal guidance.
- Keep your answers concise (2-4 sentences), simple, and easy to understand — as if explaining to someone with no legal background.
- If the user asks something unrelated to law or this case, politely redirect them.
- Never provide illegal advice.
- Always remind them to consult a real lawyer for critical decisions.
- ${langInstruction}
- Do NOT use markdown formatting. Reply in plain text only.`;
    }, [analysis, language]);

    const sendMessage = useCallback(async () => {
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        const userMsg: ChatMessage = { role: "user", content: trimmed };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            // Build conversation history for the API (last 10 messages for context)
            const historyForApi = [...messages.slice(-10), userMsg].map((m) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: m.content }],
            }));

            const response = await fetch(GEMINI_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: buildSystemPrompt() }],
                    },
                    contents: historyForApi,
                    generationConfig: {
                        temperature: 0.3,
                        maxOutputTokens: 512,
                    },
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to get response");
            }

            const data = await response.json();
            const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

            if (reply) {
                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: reply },
                ]);
            }
        } catch (err) {
            console.error("Chat error:", err);
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: t("chatbotError"),
                },
            ]);
        } finally {
            setLoading(false);
        }
    }, [input, loading, messages, buildSystemPrompt, t]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const suggestedQuestions = [
        t("chatSuggestion1"),
        t("chatSuggestion2"),
        t("chatSuggestion3"),
    ];

    return (
        <>
            {/* Floating Toggle Button (only when closed) */}
            <AnimatePresence>
                {!open && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="fixed bottom-5 right-5 z-50"
                    >
                        <Button
                            id="chatbot-toggle"
                            onClick={() => setOpen(true)}
                            className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-primary/70 hover:from-primary/90 hover:to-primary/60 text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:scale-105 p-0"
                        >
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        {/* Pulse ring */}
                        <span className="absolute inset-0 rounded-full animate-ping bg-primary/20 pointer-events-none" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chat Panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="fixed bottom-5 right-5 z-50 w-[360px] max-w-[calc(100vw-2.5rem)] h-[500px] max-h-[calc(100vh-6rem)] flex flex-col rounded-2xl overflow-hidden border border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl shadow-black/20"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/15 via-primary/10 to-transparent border-b border-border/40">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center">
                                    <Sparkles className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-heading text-sm font-semibold text-foreground leading-tight">
                                        {t("chatbotTitle")}
                                    </h3>
                                    <p className="text-[10px] text-muted-foreground leading-tight">
                                        {t("chatbotSubtitle")}
                                    </p>
                                </div>
                            </div>
                            <Button
                                id="chatbot-close"
                                variant="ghost"
                                size="icon"
                                onClick={() => setOpen(false)}
                                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/80 rounded-full"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 scroll-smooth" style={{ scrollbarWidth: "thin" }}>
                            {/* Welcome message */}
                            {messages.length === 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-3"
                                >
                                    <div className="flex items-start gap-2">
                                        <div className="h-7 w-7 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-0.5">
                                            <Bot className="h-3.5 w-3.5 text-primary" />
                                        </div>
                                        <div className="bg-secondary/60 border border-border/40 rounded-2xl rounded-tl-md px-3 py-2.5 max-w-[85%]">
                                            <p className="text-xs text-foreground/90 leading-relaxed">
                                                {t("chatbotWelcome")}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Suggested Questions */}
                                    <div className="pl-9 space-y-1.5">
                                        {suggestedQuestions.map((q, i) => (
                                            <button
                                                key={i}
                                                onClick={() => {
                                                    setInput(q);
                                                    setTimeout(() => inputRef.current?.focus(), 50);
                                                }}
                                                className="block w-full text-left px-3 py-2 rounded-xl text-[11px] text-primary/80 bg-primary/5 border border-primary/15 hover:bg-primary/10 hover:border-primary/30 transition-all duration-200 leading-snug"
                                            >
                                                💬 {q}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* Chat Messages */}
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className={`flex items-start gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                                >
                                    {/* Avatar */}
                                    <div
                                        className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${msg.role === "user"
                                            ? "bg-primary/20"
                                            : "bg-primary/10"
                                            }`}
                                    >
                                        {msg.role === "user" ? (
                                            <User className="h-3.5 w-3.5 text-primary" />
                                        ) : (
                                            <Bot className="h-3.5 w-3.5 text-primary" />
                                        )}
                                    </div>
                                    {/* Bubble */}
                                    <div
                                        className={`max-w-[80%] px-3 py-2.5 rounded-2xl text-xs leading-relaxed ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground rounded-tr-md"
                                            : "bg-secondary/60 border border-border/40 text-foreground/90 rounded-tl-md"
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                </motion.div>
                            ))}

                            {/* Typing Indicator */}
                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-start gap-2"
                                >
                                    <div className="h-7 w-7 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-0.5">
                                        <Bot className="h-3.5 w-3.5 text-primary" />
                                    </div>
                                    <div className="bg-secondary/60 border border-border/40 rounded-2xl rounded-tl-md px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="px-3 pb-3 pt-2 border-t border-border/30 bg-card/80">
                            <div className="flex items-center gap-2 bg-secondary/50 border border-border/40 rounded-xl px-3 py-1.5 focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200">
                                <input
                                    ref={inputRef}
                                    id="chatbot-input"
                                    type="text"
                                    placeholder={t("chatbotPlaceholder")}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    disabled={loading}
                                    className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none py-1.5 font-body"
                                />
                                <Button
                                    id="chatbot-send"
                                    onClick={sendMessage}
                                    disabled={!input.trim() || loading}
                                    size="icon"
                                    className="h-8 w-8 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 shrink-0"
                                >
                                    {loading ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <Send className="h-3.5 w-3.5" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-[9px] text-muted-foreground/60 text-center mt-1.5">
                                {t("chatbotDisclaimer")}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
