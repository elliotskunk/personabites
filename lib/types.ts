/**
 * CORE TYPE DEFINITIONS
 */

export type Tier = "low" | "medium" | "high";

export interface ProductData {
  productName?: string;
  brands?: string;
  quantity?: string;
  categories?: string;
  ingredientsText?: string;
  barcode?: string;
  imageUrl?: string;
}

export interface Nutriments {
  energyKcal?: number;
  fat?: number;
  saturatedFat?: number;
  carbohydrates?: number;
  sugars?: number;
  fibre?: number;
  proteins?: number;
  salt?: number;
  sodium?: number;
}

export interface AnalysisResult {
  // Data availability
  hasNutrition: boolean;
  hasIngredients: boolean;
  missingFields: string[];

  // Product info
  product: ProductData;
  nutriments?: Nutriments;

  // Feature flags (computed)
  features: FeatureFlags;
}

export interface FeatureFlags {
  // Nutrient tiers
  sugarTier?: Tier;
  saltTier?: Tier;
  saturatedFatTier?: Tier;
  fibreTier?: Tier;
  proteinTier?: Tier;
  energyDensityTier?: Tier;

  // Counts
  ingredientCount?: number;
  additiveCount: number;

  // Boolean flags
  emulsifierDetected: boolean;
  sweetenerDetected: boolean;
  upfMarkersDetected: boolean;
  pufaOilDetected: boolean;
  processedMeatHint: boolean;

  // Allergens detected
  allergens: string[];

  // Lists for transparency
  detectedAdditives: string[];
  detectedEmulsifiers: string[];
  detectedSweeteners: string[];
  detectedUpfMarkers: string[];
  detectedPufaOils: string[];
}

export interface PersonaTake {
  personaId: string;
  personaName: string;
  icon: string;
  take: string;
  confidenceNote?: string;
  whyFlags: string[]; // Human-readable flags used
}

export interface PersonaResult {
  summary: string;
  personas: PersonaTake[];
}

// Persona types
export type PersonaId =
  | "evidence-pragmatist"
  | "diabetes-focused"
  | "hypertension-focused"
  | "sports-nutritionist"
  | "gut-microbiome"
  | "upf-sceptic"
  | "metabolic-health";
