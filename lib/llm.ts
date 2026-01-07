/**
 * LLM ABSTRACTION LAYER
 * Pluggable adapter for LLM-powered persona takes
 * Falls back to deterministic templates if no API key
 */

import type { AnalysisResult, PersonaTake, PersonaId } from "./types";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

interface LLMPersonaRequest {
  personaId: PersonaId;
  personaName: string;
  analysis: AnalysisResult;
}

/**
 * Generate persona take using LLM or fallback to template
 */
export async function generateLLMPersonaTake(
  request: LLMPersonaRequest
): Promise<{ take: string; usedLLM: boolean }> {
  // If no API key, return early (caller will use deterministic template)
  if (!ANTHROPIC_API_KEY) {
    return { take: "", usedLLM: false };
  }

  try {
    const prompt = buildPrompt(request);
    const response = await callAnthropicAPI(prompt);
    return { take: response.take, usedLLM: true };
  } catch (error) {
    console.error("LLM call failed, using fallback:", error);
    return { take: "", usedLLM: false };
  }
}

/**
 * Build safe prompt for LLM
 */
function buildPrompt(request: LLMPersonaRequest): string {
  const { personaName, analysis } = request;
  const { product, nutriments, features, missingFields } = analysis;

  let prompt = `You are the "${personaName}" persona in a food analysis app.

STRICT RULES:
- Output 1-2 lines, max 240 characters
- Base your take ONLY on the provided data
- If data is missing, acknowledge it briefly
- Use neutral, non-moralising language
- No medical claims or diagnoses
- No weight-loss framing or shaming language

PRODUCT: ${product.productName || "Unknown"}
${product.brands ? `BRAND: ${product.brands}` : ""}

`;

  if (missingFields.length > 0) {
    prompt += `MISSING DATA: ${missingFields.join(", ")}\n`;
  }

  if (nutriments) {
    prompt += `NUTRITION (per 100g):
- Energy: ${nutriments.energyKcal || "N/A"} kcal
- Sugar: ${nutriments.sugars !== undefined ? nutriments.sugars.toFixed(1) + "g" : "N/A"} (${features.sugarTier || "unknown"})
- Salt: ${nutriments.salt !== undefined ? nutriments.salt.toFixed(2) + "g" : "N/A"} (${features.saltTier || "unknown"})
- Sat. Fat: ${nutriments.saturatedFat !== undefined ? nutriments.saturatedFat.toFixed(1) + "g" : "N/A"} (${features.saturatedFatTier || "unknown"})
- Fibre: ${nutriments.fibre !== undefined ? nutriments.fibre.toFixed(1) + "g" : "N/A"} (${features.fibreTier || "unknown"})
- Protein: ${nutriments.proteins !== undefined ? nutriments.proteins.toFixed(1) + "g" : "N/A"} (${features.proteinTier || "unknown"})
`;
  }

  if (analysis.hasIngredients) {
    prompt += `\nINGREDIENTS INFO:
- Count: ${features.ingredientCount || "unknown"}
- Additives: ${features.additiveCount}
- Emulsifiers: ${features.emulsifierDetected ? "yes" : "no"}
- Sweeteners: ${features.sweetenerDetected ? "yes" : "no"}
- UPF markers: ${features.upfMarkersDetected ? "yes" : "no"}
`;
  }

  prompt += `\nRespond with JSON: {"take": "your 1-2 line take here"}`;

  return prompt;
}

/**
 * Call Anthropic API
 */
async function callAnthropicAPI(prompt: string): Promise<{ take: string }> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-haiku-20240307",
      max_tokens: 150,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.content[0].text;

  // Try to parse JSON
  try {
    const parsed = JSON.parse(text);
    return { take: parsed.take.slice(0, 240) }; // Enforce max length
  } catch {
    // If not JSON, use the text as-is
    return { take: text.slice(0, 240) };
  }
}
