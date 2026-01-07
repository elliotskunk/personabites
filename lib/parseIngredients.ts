/**
 * INGREDIENT PARSING & FEATURE EXTRACTION
 * Extracts allergens, additives, UPF markers, etc. from ingredients text
 */

// Common allergens (UK/EU)
const ALLERGENS = [
  { name: "gluten", patterns: ["wheat", "gluten", "barley", "rye", "oats"] },
  { name: "milk", patterns: ["milk", "lactose", "whey", "casein", "cream", "butter", "cheese", "yogurt", "yoghurt"] },
  { name: "egg", patterns: ["egg", "albumin"] },
  { name: "soy", patterns: ["soy", "soya", "soybean"] },
  { name: "peanuts", patterns: ["peanut"] },
  { name: "tree nuts", patterns: ["almond", "hazelnut", "walnut", "cashew", "pecan", "pistachio", "macadamia"] },
  { name: "fish", patterns: ["fish", "anchovy", "cod", "haddock", "salmon", "tuna"] },
  { name: "crustaceans", patterns: ["crustacean", "crab", "lobster", "prawn", "shrimp"] },
  { name: "molluscs", patterns: ["mollusc", "mussel", "oyster", "squid", "clam"] },
  { name: "sesame", patterns: ["sesame", "tahini"] },
  { name: "mustard", patterns: ["mustard"] },
  { name: "celery", patterns: ["celery", "celeriac"] },
  { name: "sulphites", patterns: ["sulphite", "sulfite", "e220", "e221", "e222", "e223", "e224"] },
  { name: "lupin", patterns: ["lupin", "lupine"] },
];

// E-numbers and common additives
const EMULSIFIERS = [
  "e471", "e472", "e473", "e474", "e475", "e476", "e477",
  "lecithin", "soy lecithin", "sunflower lecithin",
  "mono- and diglycerides", "mono and diglycerides",
  "polysorbate", "carboxymethylcellulose", "carrageenan",
  "xanthan gum", "guar gum",
];

const SWEETENERS = [
  "aspartame", "e951",
  "acesulfame k", "acesulfame potassium", "e950",
  "sucralose", "e955",
  "saccharin", "e954",
  "stevia", "e960",
  "sorbitol", "e420",
  "maltitol", "e965",
  "xylitol", "e967",
];

const UPF_MARKERS = [
  "flavouring", "flavoring", "natural flavouring", "natural flavoring",
  "hydrolysed", "hydrolyzed",
  "modified starch", "modified corn starch",
  "maltodextrin",
  "high fructose corn syrup", "glucose-fructose syrup",
  "invert sugar syrup",
  "protein isolate", "soy protein isolate", "whey protein isolate",
];

const PROCESSED_MEAT_MARKERS = [
  "cured", "nitrite", "nitrate", "sodium nitrite", "e250", "e251", "e252",
  "bacon", "ham", "salami", "pepperoni", "chorizo", "sausage",
];

// High PUFA oils (seed/vegetable oils) - metabolic health concern
const PUFA_OILS = [
  "sunflower oil",
  "safflower oil",
  "corn oil",
  "soybean oil",
  "soy oil",
  "cottonseed oil",
  "grapeseed oil",
  "canola oil",
  "rapeseed oil",
  "vegetable oil",
  "palm oil", // high in processing concerns
  "margarine",
];

/**
 * Parse ingredients text and extract features
 */
export function parseIngredients(ingredientsText: string) {
  const normalized = ingredientsText.toLowerCase();

  // Split into individual ingredients (rough heuristic)
  const ingredientList = ingredientsText
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const ingredientCount = ingredientList.length;

  // Detect allergens
  const allergens: string[] = [];
  for (const allergen of ALLERGENS) {
    for (const pattern of allergen.patterns) {
      if (normalized.includes(pattern)) {
        if (!allergens.includes(allergen.name)) {
          allergens.push(allergen.name);
        }
        break;
      }
    }
  }

  // Detect emulsifiers
  const detectedEmulsifiers: string[] = [];
  for (const emulsifier of EMULSIFIERS) {
    if (normalized.includes(emulsifier)) {
      detectedEmulsifiers.push(emulsifier);
    }
  }

  // Detect sweeteners
  const detectedSweeteners: string[] = [];
  for (const sweetener of SWEETENERS) {
    if (normalized.includes(sweetener)) {
      detectedSweeteners.push(sweetener);
    }
  }

  // Detect UPF markers
  const detectedUpfMarkers: string[] = [];
  for (const marker of UPF_MARKERS) {
    if (normalized.includes(marker)) {
      detectedUpfMarkers.push(marker);
    }
  }

  // Detect processed meat hints
  let processedMeatHint = false;
  for (const marker of PROCESSED_MEAT_MARKERS) {
    if (normalized.includes(marker)) {
      processedMeatHint = true;
      break;
    }
  }

  // Detect PUFA oils (seed/vegetable oils)
  const detectedPufaOils: string[] = [];
  for (const oil of PUFA_OILS) {
    if (normalized.includes(oil)) {
      detectedPufaOils.push(oil);
    }
  }

  // Extract E-numbers using regex
  const eNumbers = ingredientsText.match(/\b[Ee]\d{3,4}[a-z]?\b/g) || [];
  const detectedAdditives = [...new Set(eNumbers.map((e) => e.toLowerCase()))];

  return {
    ingredientCount,
    allergens,
    detectedEmulsifiers,
    detectedSweeteners,
    detectedUpfMarkers,
    detectedAdditives,
    detectedPufaOils,
    emulsifierDetected: detectedEmulsifiers.length > 0,
    sweetenerDetected: detectedSweeteners.length > 0,
    upfMarkersDetected: detectedUpfMarkers.length > 0,
    pufaOilDetected: detectedPufaOils.length > 0,
    processedMeatHint,
    additiveCount: detectedAdditives.length,
  };
}
