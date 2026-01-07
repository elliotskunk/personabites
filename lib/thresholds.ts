/**
 * THRESHOLDS FOR NUTRIENT ANALYSIS
 * Based on UK NHS guidelines and Food Standards Agency traffic light system
 * All values are per 100g/100ml unless otherwise noted
 */

export const THRESHOLDS = {
  // Sugar (per 100g)
  sugar: {
    low: 5, // ≤5g per 100g is low
    high: 22.5, // >22.5g per 100g is high
  },

  // Fat (per 100g)
  fat: {
    low: 3, // ≤3g per 100g is low
    high: 17.5, // >17.5g per 100g is high
  },

  // Saturated fat (per 100g)
  saturatedFat: {
    low: 1.5, // ≤1.5g per 100g is low
    high: 5, // >5g per 100g is high
  },

  // Salt (per 100g)
  salt: {
    low: 0.3, // ≤0.3g per 100g is low
    high: 1.5, // >1.5g per 100g is high
  },

  // Fibre (per 100g) - higher is better
  fibre: {
    low: 3, // <3g per 100g is low
    high: 6, // ≥6g per 100g is high (good)
  },

  // Protein (per 100g)
  protein: {
    low: 5, // <5g per 100g is low
    moderate: 10, // 5-10g is moderate
    high: 20, // >20g is high
  },

  // Energy density (kcal per 100g)
  energy: {
    low: 100, // <100 kcal per 100g is low
    moderate: 300, // 100-300 is moderate
    high: 400, // >400 is high
  },

  // UPF markers
  upf: {
    ingredientCountThreshold: 10, // >10 ingredients suggests ultra-processed
    additiveCountThreshold: 3, // ≥3 additives is notable
  },
} as const;

/**
 * Helper function to determine tier based on thresholds
 */
export function getTier(
  value: number,
  thresholds: { low: number; high: number }
): "low" | "medium" | "high" {
  if (value <= thresholds.low) return "low";
  if (value >= thresholds.high) return "high";
  return "medium";
}

/**
 * Helper for reverse tiers (where high is good, like fibre)
 */
export function getReverseTier(
  value: number,
  thresholds: { low: number; high: number }
): "low" | "medium" | "high" {
  if (value < thresholds.low) return "low";
  if (value >= thresholds.high) return "high";
  return "medium";
}
