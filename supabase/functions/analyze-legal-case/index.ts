import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Groq API — uses Meta LLaMA 3.1 8B (free tier: 14,400 req/day)
const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const ANALYSIS_MODEL = "llama-3.1-8b-instant";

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
  "confidenceScore": A number between 0 and 100 representing how confident you are in this analysis,
  "keyAdvice": "The single most important piece of advice for the person in 1-2 sentences"
}

IMPORTANT RULES:
- Keep language extremely simple - imagine explaining to someone who has never been to school
- Focus on practical, actionable guidance
- Never give illegal advice
- Always emphasize consulting a real lawyer for specific situations
- Output ONLY the JSON object, nothing else`;

async function callGroq(apiKey: string, messages: unknown[]): Promise<Response> {
  return fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: ANALYSIS_MODEL,
      messages,
      temperature: 0.1,
      max_tokens: 4096,
    }),
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY is not configured");

    const { text, language } = body;
    const languageInstruction =
      language && language !== "auto"
        ? `\n\nCRITICAL LANGUAGE INSTRUCTION: You MUST write ALL values in the JSON response in ${language} language. This includes caseSummary, caseType, applicableLaws descriptions, courtHierarchy, appealGuidance, bailGuidance, writPetition, requiredDocuments, and keyAdvice. Every single text field MUST be in ${language}. Do NOT use English for any field value. The entire JSON response content must be in ${language}.`
        : `\n\nDetect the language of the user's input and respond with ALL JSON field values in that same language.`;

    const response = await callGroq(GROQ_API_KEY, [
      { role: "system", content: SYSTEM_PROMPT + languageInstruction },
      { role: "user", content: `Analyze this legal matter:\n\n${text}` },
    ]);

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded. Please try again in a moment.",
          }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errorText = await response.text();
      console.error("Groq API error:", response.status, errorText);
      throw new Error("AI analysis failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("No response from AI");

    // Parse the JSON response — handle potential markdown wrapping
    let parsed;
    try {
      const cleaned = content
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse analysis");
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-legal-case error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
