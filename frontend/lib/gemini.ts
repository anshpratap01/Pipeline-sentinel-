import 'server-only';

export interface LogAnalysis {
  conclusion: string;
  suggestion: string;
}

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);

/** Asks Gemini for a root cause and a suggested fix for a CI log. */
export async function analyzeLog(logText: string): Promise<LogAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set; cannot analyze the failure log.');
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const prompt = `You are an expert software development assistant. Analyze the following CI/CD error log and provide a concise root cause and a suggested fix.
Respond with a JSON object with two string keys: "conclusion" and "suggestion".

Log:
---
${logText}
---`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error ${res.status}: ${await res.text()}`);

  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  try {
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
    return { conclusion: String(parsed.conclusion ?? ''), suggestion: String(parsed.suggestion ?? '') };
  } catch {
    return { conclusion: text.trim() || 'No analysis returned.', suggestion: '' };
  }
}
