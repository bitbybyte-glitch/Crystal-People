const AI_API_URL = import.meta.env.VITE_AI_API_URL || "/api/ai";

/**
 * Calls your server-side AI endpoint.
 * Keep Gemini credentials on the server (for example, in a Supabase Edge Function).
 * Expected request: { prompt, systemInstruction?, responseSchema? }
 */
export async function callGeminiAPI({ prompt, systemInstruction, responseSchema = null }) {
  const delays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      const response = await fetch(AI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, systemInstruction, responseSchema }),
      });

      if (!response.ok) throw new Error(`AI service returned HTTP ${response.status}`);

      const data = await response.json();
      // Your backend can return either { result: ... } or { text: ... }.
      const result = data.result ?? data.text;
      if (result == null) throw new Error("The AI service returned an empty response.");

      if (responseSchema && typeof result === "string") return JSON.parse(result);
      return result;
    } catch (error) {
      if (attempt === delays.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
}
