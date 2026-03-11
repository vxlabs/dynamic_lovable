import { getDocument } from "@/lib/firestore";

export interface SEOSuggestion {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

const GEMINI_MODEL = "gemini-2.5-flash-lite";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export async function fetchSEOSuggestions(context: {
  title: string;
  slug: string;
  contentPreview: string;
  tags?: string;
  currentSeoTitle?: string;
  currentDescription?: string;
}): Promise<SEOSuggestion[]> {
  const apiKeyDoc = await getDocument<{ geminiApiKey: string }>("settings", "apikeys");
  const apiKey = apiKeyDoc?.geminiApiKey;
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  const prompt = `Act as an SEO expert. Suggest 5 options for a Meta Title (max 60 characters) and a Meta Description (max 155 characters) for a fitness website page.

Page Title: ${context.title}
Page Slug: ${context.slug}
Content Preview: ${context.contentPreview}
${context.tags ? `Tags/Keywords: ${context.tags}` : ""}
${context.currentSeoTitle ? `Current SEO Title: ${context.currentSeoTitle}` : ""}
${context.currentDescription ? `Current Description: ${context.currentDescription}` : ""}

Target Keyword: Derive from the page content and title
Secondary Keywords: Derive from the content (e.g., fat loss, muscle gain, workout plans, fitness coaching)
Target Audience: Fitness enthusiasts, gym goers, beginners, and professionals
Tone: High-energy, professional, and motivational
Key USP: Derive from the page content

Please ensure the titles are catchy and the descriptions include a clear Call to Action (CTA).

Return ONLY a valid JSON array of exactly 5 objects, each with these exact keys:
- "seoTitle" (max 60 chars, catchy)
- "seoDescription" (max 155 chars, includes CTA)
- "seoKeywords" (comma-separated relevant keywords)

Example format:
[
  {"seoTitle": "...", "seoDescription": "...", "seoKeywords": "..."},
  ...
]`;

  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8 },
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    if (res.status === 429) {
      const retryMsg = errData?.error?.details?.find((d: any) => d.retryDelay)?.retryDelay || "a moment";
      throw new Error(`RATE_LIMITED: Please retry in ${retryMsg}`);
    }
    throw new Error(`API_ERROR: ${res.status}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // Extract JSON array from response
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (!arrayMatch) {
    throw new Error("PARSE_ERROR");
  }

  const suggestions: SEOSuggestion[] = JSON.parse(arrayMatch[0]);
  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    throw new Error("PARSE_ERROR");
  }

  return suggestions.slice(0, 5);
}
