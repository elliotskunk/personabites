import { describe, it, expect } from "vitest";
import { analyseProduct } from "../analyse";
import type { ProductData, Nutriments } from "../types";

describe("analyseProduct", () => {
  it("should detect missing data", () => {
    const product: ProductData = {
      productName: "Test Product",
    };

    const result = analyseProduct(product);

    expect(result.hasNutrition).toBe(false);
    expect(result.hasIngredients).toBe(false);
    expect(result.missingFields).toContain("nutrition data");
    expect(result.missingFields).toContain("ingredients list");
  });

  it("should classify sugar tiers correctly", () => {
    const product: ProductData = { productName: "Test" };

    // Low sugar
    const lowSugar: Nutriments = { sugars: 3 };
    const lowResult = analyseProduct(product, lowSugar);
    expect(lowResult.features.sugarTier).toBe("low");

    // Medium sugar
    const medSugar: Nutriments = { sugars: 10 };
    const medResult = analyseProduct(product, medSugar);
    expect(medResult.features.sugarTier).toBe("medium");

    // High sugar
    const highSugar: Nutriments = { sugars: 30 };
    const highResult = analyseProduct(product, highSugar);
    expect(highResult.features.sugarTier).toBe("high");
  });

  it("should classify salt tiers correctly", () => {
    const product: ProductData = { productName: "Test" };

    // Low salt
    const lowSalt: Nutriments = { salt: 0.2 };
    const lowResult = analyseProduct(product, lowSalt);
    expect(lowResult.features.saltTier).toBe("low");

    // Medium salt
    const medSalt: Nutriments = { salt: 0.8 };
    const medResult = analyseProduct(product, medSalt);
    expect(medResult.features.saltTier).toBe("medium");

    // High salt
    const highSalt: Nutriments = { salt: 2.0 };
    const highResult = analyseProduct(product, highSalt);
    expect(highResult.features.saltTier).toBe("high");
  });

  it("should classify fibre tiers correctly (reverse)", () => {
    const product: ProductData = { productName: "Test" };

    // Low fibre (bad)
    const lowFibre: Nutriments = { fibre: 1 };
    const lowResult = analyseProduct(product, lowFibre);
    expect(lowResult.features.fibreTier).toBe("low");

    // Medium fibre
    const medFibre: Nutriments = { fibre: 4 };
    const medResult = analyseProduct(product, medFibre);
    expect(medResult.features.fibreTier).toBe("medium");

    // High fibre (good)
    const highFibre: Nutriments = { fibre: 8 };
    const highResult = analyseProduct(product, highFibre);
    expect(highResult.features.fibreTier).toBe("high");
  });

  it("should analyse ingredients when provided", () => {
    const product: ProductData = { productName: "Test" };
    const ingredients =
      "Water, wheat flour, sugar, E471, natural flavouring, milk";

    const result = analyseProduct(product, undefined, ingredients);

    expect(result.hasIngredients).toBe(true);
    expect(result.features.ingredientCount).toBe(6);
    expect(result.features.allergens).toContain("gluten");
    expect(result.features.allergens).toContain("milk");
    expect(result.features.emulsifierDetected).toBe(true);
    expect(result.features.upfMarkersDetected).toBe(true);
  });

  it("should combine nutrition and ingredients analysis", () => {
    const product: ProductData = { productName: "Test Product" };
    const nutriments: Nutriments = {
      energyKcal: 350,
      sugars: 25,
      salt: 1.8,
      fibre: 2,
      proteins: 8,
    };
    const ingredients =
      "Wheat flour, sugar, palm oil, E471, E322, natural flavouring";

    const result = analyseProduct(product, nutriments, ingredients);

    expect(result.hasNutrition).toBe(true);
    expect(result.hasIngredients).toBe(true);
    expect(result.missingFields).toHaveLength(0);

    // Check nutrient tiers
    expect(result.features.sugarTier).toBe("high");
    expect(result.features.saltTier).toBe("high");
    expect(result.features.fibreTier).toBe("low");
    expect(result.features.proteinTier).toBe("medium");

    // Check ingredient features
    expect(result.features.emulsifierDetected).toBe(true);
    expect(result.features.upfMarkersDetected).toBe(true);
  });

  it("should handle protein tiers", () => {
    const product: ProductData = { productName: "Test" };

    // Low protein
    const lowProtein: Nutriments = { proteins: 3 };
    const lowResult = analyseProduct(product, lowProtein);
    expect(lowResult.features.proteinTier).toBe("low");

    // Medium protein
    const medProtein: Nutriments = { proteins: 12 };
    const medResult = analyseProduct(product, medProtein);
    expect(medResult.features.proteinTier).toBe("medium");

    // High protein
    const highProtein: Nutriments = { proteins: 25 };
    const highResult = analyseProduct(product, highProtein);
    expect(highResult.features.proteinTier).toBe("high");
  });

  it("should handle energy density tiers", () => {
    const product: ProductData = { productName: "Test" };

    // Low energy
    const lowEnergy: Nutriments = { energyKcal: 80 };
    const lowResult = analyseProduct(product, lowEnergy);
    expect(lowResult.features.energyDensityTier).toBe("low");

    // Medium energy
    const medEnergy: Nutriments = { energyKcal: 250 };
    const medResult = analyseProduct(product, medEnergy);
    expect(medResult.features.energyDensityTier).toBe("medium");

    // High energy
    const highEnergy: Nutriments = { energyKcal: 500 };
    const highResult = analyseProduct(product, highEnergy);
    expect(highResult.features.energyDensityTier).toBe("high");
  });
});
