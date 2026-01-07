/**
 * CORE ANALYSIS ENGINE
 * Deterministic feature extraction from product data
 */

import { getTier, getReverseTier, THRESHOLDS } from "./thresholds";
import { parseIngredients } from "./parseIngredients";
import type { AnalysisResult, FeatureFlags, ProductData, Nutriments } from "./types";

export function analyseProduct(
  product: ProductData,
  nutriments?: Nutriments,
  ingredientsText?: string
): AnalysisResult {
  const hasNutrition = nutriments !== undefined && Object.keys(nutriments).length > 0;
  const hasIngredients = !!ingredientsText && ingredientsText.length > 0;

  const missingFields: string[] = [];
  if (!hasNutrition) missingFields.push("nutrition data");
  if (!hasIngredients) missingFields.push("ingredients list");

  // Initialize feature flags
  const features: FeatureFlags = {
    additiveCount: 0,
    emulsifierDetected: false,
    sweetenerDetected: false,
    upfMarkersDetected: false,
    pufaOilDetected: false,
    processedMeatHint: false,
    allergens: [],
    detectedAdditives: [],
    detectedEmulsifiers: [],
    detectedSweeteners: [],
    detectedUpfMarkers: [],
    detectedPufaOils: [],
  };

  // Analyse nutrients if available
  if (hasNutrition && nutriments) {
    if (nutriments.sugars !== undefined) {
      features.sugarTier = getTier(nutriments.sugars, THRESHOLDS.sugar);
    }
    if (nutriments.salt !== undefined) {
      features.saltTier = getTier(nutriments.salt, THRESHOLDS.salt);
    }
    if (nutriments.saturatedFat !== undefined) {
      features.saturatedFatTier = getTier(nutriments.saturatedFat, THRESHOLDS.saturatedFat);
    }
    if (nutriments.fibre !== undefined) {
      features.fibreTier = getReverseTier(nutriments.fibre, THRESHOLDS.fibre);
    }
    if (nutriments.proteins !== undefined) {
      // Protein tier
      if (nutriments.proteins < THRESHOLDS.protein.low) {
        features.proteinTier = "low";
      } else if (nutriments.proteins >= THRESHOLDS.protein.high) {
        features.proteinTier = "high";
      } else {
        features.proteinTier = "medium";
      }
    }
    if (nutriments.energyKcal !== undefined) {
      if (nutriments.energyKcal < THRESHOLDS.energy.low) {
        features.energyDensityTier = "low";
      } else if (nutriments.energyKcal >= THRESHOLDS.energy.high) {
        features.energyDensityTier = "high";
      } else {
        features.energyDensityTier = "medium";
      }
    }
  }

  // Analyse ingredients if available
  if (hasIngredients && ingredientsText) {
    const parsed = parseIngredients(ingredientsText);
    features.ingredientCount = parsed.ingredientCount;
    features.additiveCount = parsed.additiveCount;
    features.allergens = parsed.allergens;
    features.detectedAdditives = parsed.detectedAdditives;
    features.detectedEmulsifiers = parsed.detectedEmulsifiers;
    features.detectedSweeteners = parsed.detectedSweeteners;
    features.detectedUpfMarkers = parsed.detectedUpfMarkers;
    features.detectedPufaOils = parsed.detectedPufaOils;
    features.emulsifierDetected = parsed.emulsifierDetected;
    features.sweetenerDetected = parsed.sweetenerDetected;
    features.upfMarkersDetected = parsed.upfMarkersDetected;
    features.pufaOilDetected = parsed.pufaOilDetected;
    features.processedMeatHint = parsed.processedMeatHint;
  }

  return {
    hasNutrition,
    hasIngredients,
    missingFields,
    product,
    nutriments,
    features,
  };
}
