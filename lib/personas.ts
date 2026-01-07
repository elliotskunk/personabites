/**
 * PERSONA RUBRICS & TEMPLATES
 * Deterministic persona takes based on feature flags
 */

import type { AnalysisResult, PersonaTake, PersonaResult } from "./types";

/**
 * Generate persona takes from analysis
 */
export function generatePersonaTakes(analysis: AnalysisResult): PersonaResult {
  const personas: PersonaTake[] = [
    evidencePragmatist(analysis),
    diabetesFocused(analysis),
    hypertensionFocused(analysis),
    sportsNutritionist(analysis),
    gutMicrobiomeNerd(analysis),
    upfSceptic(analysis),
    metabolicHealth(analysis),
  ];

  const summary = generateSummary(analysis);

  return { summary, personas };
}

/**
 * Generate neutral summary line
 */
function generateSummary(analysis: AnalysisResult): string {
  const { product, hasNutrition, hasIngredients } = analysis;

  const name = product.productName || "Product";

  if (!hasNutrition && !hasIngredients) {
    return `${name} – Limited data available for analysis.`;
  }

  if (!hasNutrition) {
    return `${name} – Ingredients available; nutrition data missing.`;
  }

  if (!hasIngredients) {
    return `${name} – Nutrition data available; ingredients list missing.`;
  }

  return `${name} – Full data available for analysis.`;
}

/**
 * PERSONA 1: Evidence Pragmatist (NHS-ish)
 */
function evidencePragmatist(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition, nutriments } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasNutrition) {
    take = "No nutrition data to review. Consider products with complete labelling for informed choices.";
    whyFlags.push("Missing nutrition data");
  } else {
    const concerns: string[] = [];
    const positives: string[] = [];

    if (features.saturatedFatTier === "high") {
      concerns.push("high saturated fat");
      whyFlags.push(`Saturated fat: high (${nutriments?.saturatedFat?.toFixed(1)}g/100g)`);
    }
    if (features.sugarTier === "high") {
      concerns.push("high sugar");
      whyFlags.push(`Sugar: high (${nutriments?.sugars?.toFixed(1)}g/100g)`);
    }
    if (features.saltTier === "high") {
      concerns.push("high salt");
      whyFlags.push(`Salt: high (${nutriments?.salt?.toFixed(2)}g/100g)`);
    }
    if (features.fibreTier === "high") {
      positives.push("good fibre");
      whyFlags.push(`Fibre: high (${nutriments?.fibre?.toFixed(1)}g/100g)`);
    }

    if (concerns.length > 0) {
      take = `Watch portion sizes – contains ${concerns.join(", ")}.`;
      if (positives.length > 0) {
        take += ` ${positives[0]} is a plus.`;
      }
    } else if (positives.length > 0) {
      take = `Reasonable profile. ${positives.join(", ")} noted.`;
    } else {
      take = "Moderate nutrition profile. Part of a varied diet is fine.";
      whyFlags.push("No extreme nutrient levels");
    }
  }

  return {
    personaId: "evidence-pragmatist",
    personaName: "Evidence Pragmatist",
    icon: "🩺",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 2: Diabetes-Focused
 */
function diabetesFocused(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition, nutriments } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasNutrition) {
    take = "No carb or sugar data available. Can't assess glycaemic impact.";
    whyFlags.push("Missing nutrition data");
  } else {
    if (features.sugarTier === "high") {
      take = "High sugar content – likely to spike glucose. Pair with protein/fibre if consuming.";
      whyFlags.push(`Sugar: high (${nutriments?.sugars?.toFixed(1)}g/100g)`);
    } else if (features.sugarTier === "medium") {
      if (features.fibreTier === "high" || features.fibreTier === "medium") {
        take = "Moderate sugar, decent fibre – slower glucose release. Monitor portions.";
        whyFlags.push(`Sugar: medium (${nutriments?.sugars?.toFixed(1)}g/100g)`, `Fibre: ${features.fibreTier}`);
      } else {
        take = "Moderate sugar, low fibre – check portion size and context.";
        whyFlags.push(`Sugar: medium (${nutriments?.sugars?.toFixed(1)}g/100g)`, "Fibre: low");
      }
    } else {
      take = "Low sugar – good choice for stable glucose. Check total carbs for portions.";
      whyFlags.push(`Sugar: low (${nutriments?.sugars?.toFixed(1)}g/100g)`);
    }
  }

  return {
    personaId: "diabetes-focused",
    personaName: "Diabetes-Focused",
    icon: "🩸",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 3: Hypertension-Focused
 */
function hypertensionFocused(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition, nutriments } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasNutrition) {
    take = "No salt data available. Can't assess sodium impact.";
    whyFlags.push("Missing nutrition data");
  } else {
    if (features.saltTier === "high") {
      take = "High salt content – may contribute to elevated blood pressure. Use sparingly.";
      whyFlags.push(`Salt: high (${nutriments?.salt?.toFixed(2)}g/100g)`);
      if (features.processedMeatHint) {
        take += " Processed meat detected.";
        whyFlags.push("Contains processed meat markers");
      }
    } else if (features.saltTier === "medium") {
      take = "Moderate salt – acceptable in small portions. Monitor daily intake.";
      whyFlags.push(`Salt: medium (${nutriments?.salt?.toFixed(2)}g/100g)`);
    } else {
      take = "Low salt – good choice for blood pressure management.";
      whyFlags.push(`Salt: low (${nutriments?.salt?.toFixed(2)}g/100g)`);
    }
  }

  return {
    personaId: "hypertension-focused",
    personaName: "Hypertension-Focused",
    icon: "❤️",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 4: Sports Nutritionist
 */
function sportsNutritionist(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition, nutriments } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasNutrition) {
    take = "No protein or energy data. Can't advise on performance nutrition.";
    whyFlags.push("Missing nutrition data");
  } else {
    if (features.proteinTier === "high") {
      take = "High protein – useful post-training. Check fat/carb balance for your goals.";
      whyFlags.push(`Protein: high (${nutriments?.proteins?.toFixed(1)}g/100g)`);
    } else if (features.proteinTier === "medium") {
      if (features.energyDensityTier === "high") {
        take = "Moderate protein, high energy density – consider for endurance fuelling.";
        whyFlags.push(`Protein: medium (${nutriments?.proteins?.toFixed(1)}g/100g)`, `Energy: high (${nutriments?.energyKcal} kcal/100g)`);
      } else {
        take = "Moderate protein, moderate energy – versatile snack or meal component.";
        whyFlags.push(`Protein: medium (${nutriments?.proteins?.toFixed(1)}g/100g)`);
      }
    } else {
      if (features.sugarTier === "high" || features.sugarTier === "medium") {
        take = "Low protein, higher carbs – may suit quick energy needs around training.";
        whyFlags.push(`Protein: low (${nutriments?.proteins?.toFixed(1)}g/100g)`, `Sugar: ${features.sugarTier}`);
      } else {
        take = "Low protein – not ideal as a primary protein source. Pair with protein-rich foods.";
        whyFlags.push(`Protein: low (${nutriments?.proteins?.toFixed(1)}g/100g)`);
      }
    }
  }

  return {
    personaId: "sports-nutritionist",
    personaName: "Sports Nutritionist",
    icon: "💪",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 5: Gut Microbiome Nerd
 */
function gutMicrobiomeNerd(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition, hasIngredients } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasIngredients) {
    take = "No ingredients list – can't assess fibre diversity or additives.";
    whyFlags.push("Missing ingredients data");
  } else {
    const concerns: string[] = [];
    const positives: string[] = [];

    if (features.fibreTier === "high") {
      positives.push("high fibre");
      whyFlags.push("Fibre: high");
    }

    if (features.emulsifierDetected) {
      concerns.push("emulsifiers");
      whyFlags.push(`Emulsifiers detected: ${features.detectedEmulsifiers.join(", ")}`);
    }

    if (features.sweetenerDetected) {
      concerns.push("artificial sweeteners");
      whyFlags.push(`Sweeteners detected: ${features.detectedSweeteners.join(", ")}`);
    }

    if (concerns.length > 0) {
      take = `Contains ${concerns.join(" and ")} – may affect gut microbiome. ${positives.length > 0 ? positives[0] + " is good." : ""}`;
    } else if (positives.length > 0) {
      take = "High fibre content – beneficial for gut bacteria. Diverse ingredients are a plus.";
    } else {
      take = "Moderate profile. More diverse whole plant foods would boost microbiome support.";
      whyFlags.push("No notable fibre or concerning additives");
    }
  }

  return {
    personaId: "gut-microbiome",
    personaName: "Gut Microbiome Nerd",
    icon: "🦠",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 6: UPF Sceptic
 */
function upfSceptic(analysis: AnalysisResult): PersonaTake {
  const { features, hasIngredients } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasIngredients) {
    take = "No ingredients list – can't assess processing level.";
    whyFlags.push("Missing ingredients data");
  } else {
    const flags: string[] = [];

    if (features.ingredientCount && features.ingredientCount > 10) {
      flags.push("long ingredient list");
      whyFlags.push(`Ingredient count: ${features.ingredientCount}`);
    }

    if (features.additiveCount >= 3) {
      flags.push(`${features.additiveCount} additives`);
      whyFlags.push(`Additives: ${features.detectedAdditives.join(", ")}`);
    }

    if (features.upfMarkersDetected) {
      flags.push("UPF markers");
      whyFlags.push(`UPF markers: ${features.detectedUpfMarkers.join(", ")}`);
    }

    if (flags.length >= 2) {
      take = `Ultra-processed: ${flags.join(", ")}. Consider minimally processed alternatives.`;
    } else if (flags.length === 1) {
      take = `Some processing: ${flags[0]}. Not the worst, but less is more.`;
    } else {
      take = "Short, recognisable ingredient list – closer to whole foods. Thumbs up.";
      whyFlags.push(`Ingredient count: ${features.ingredientCount || 0}`, "No major UPF markers");
    }
  }

  return {
    personaId: "upf-sceptic",
    personaName: "UPF Sceptic",
    icon: "🥬",
    take,
    whyFlags,
  };
}

/**
 * PERSONA 7: Metabolic Health Advocate (Ray Peat-inspired)
 */
function metabolicHealth(analysis: AnalysisResult): PersonaTake {
  const { features, hasIngredients, hasNutrition, nutriments } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  if (!hasIngredients && !hasNutrition) {
    take = "Need ingredients list to assess PUFA content and metabolic impact.";
    whyFlags.push("Missing ingredients and nutrition data");
  } else {
    const concerns: string[] = [];
    const positives: string[] = [];

    // Primary concern: PUFA oils (seed/vegetable oils)
    if (features.pufaOilDetected) {
      concerns.push("PUFA oils");
      whyFlags.push(
        `Seed oils detected: ${features.detectedPufaOils.join(", ")}`
      );
    }

    // Emulsifiers and industrial processing
    if (features.emulsifierDetected) {
      concerns.push("emulsifiers");
      whyFlags.push(`Emulsifiers: ${features.detectedEmulsifiers.join(", ")}`);
    }

    // Excessive fiber is viewed skeptically
    if (features.fibreTier === "high") {
      whyFlags.push("Fibre: high (may be irritating for some)");
    }

    // Saturated fat is NOT a concern in this framework
    if (
      features.saturatedFatTier === "low" &&
      !features.pufaOilDetected &&
      hasIngredients
    ) {
      positives.push("low PUFA");
      whyFlags.push("Low saturated fat, no seed oils detected");
    }

    // Simple ingredients are valued
    if (
      features.ingredientCount &&
      features.ingredientCount <= 5 &&
      !features.pufaOilDetected
    ) {
      positives.push("simple composition");
      whyFlags.push(`Ingredient count: ${features.ingredientCount}`);
    }

    // Construct the take
    if (concerns.length > 0) {
      take = `Contains ${concerns.join(" and ")} – may stress metabolism. Seek cleaner alternatives.`;
    } else if (positives.length > 0) {
      take = `Clean profile: ${positives.join(", ")}. Supports metabolic function.`;
    } else {
      take = "Moderate composition. No major PUFA concerns, no major metabolic red flags.";
      whyFlags.push("No seed oils detected", "Moderate processing level");
    }
  }

  return {
    personaId: "metabolic-health",
    personaName: "Metabolic Health Advocate",
    icon: "🔥",
    take,
    whyFlags,
  };
}
