import { describe, it, expect } from "vitest";
import { parseIngredients } from "../parseIngredients";

describe("parseIngredients", () => {
  it("should detect allergens correctly", () => {
    const result = parseIngredients(
      "Water, wheat flour, milk, eggs, soy lecithin"
    );

    expect(result.allergens).toContain("gluten");
    expect(result.allergens).toContain("milk");
    expect(result.allergens).toContain("egg");
    expect(result.allergens).toContain("soy");
  });

  it("should count ingredients", () => {
    const result = parseIngredients("Water, sugar, salt, pepper, oil");

    expect(result.ingredientCount).toBe(5);
  });

  it("should detect emulsifiers", () => {
    const result = parseIngredients(
      "Water, sugar, E471, lecithin, carrageenan"
    );

    expect(result.emulsifierDetected).toBe(true);
    expect(result.detectedEmulsifiers).toContain("e471");
    expect(result.detectedEmulsifiers).toContain("lecithin");
    expect(result.detectedEmulsifiers).toContain("carrageenan");
  });

  it("should detect sweeteners", () => {
    const result = parseIngredients("Water, aspartame, sucralose, stevia");

    expect(result.sweetenerDetected).toBe(true);
    expect(result.detectedSweeteners).toContain("aspartame");
    expect(result.detectedSweeteners).toContain("sucralose");
    expect(result.detectedSweeteners).toContain("stevia");
  });

  it("should detect UPF markers", () => {
    const result = parseIngredients(
      "Water, modified starch, natural flavouring, maltodextrin"
    );

    expect(result.upfMarkersDetected).toBe(true);
    expect(result.detectedUpfMarkers).toContain("modified starch");
    expect(result.detectedUpfMarkers).toContain("natural flavouring");
    expect(result.detectedUpfMarkers).toContain("maltodextrin");
  });

  it("should detect processed meat markers", () => {
    const result = parseIngredients("Pork, water, salt, sodium nitrite, bacon");

    expect(result.processedMeatHint).toBe(true);
  });

  it("should extract E-numbers", () => {
    const result = parseIngredients(
      "Water, sugar, E102, E110, E471, preservative E220"
    );

    expect(result.additiveCount).toBe(4);
    expect(result.detectedAdditives).toContain("e102");
    expect(result.detectedAdditives).toContain("e110");
    expect(result.detectedAdditives).toContain("e471");
    expect(result.detectedAdditives).toContain("e220");
  });

  it("should handle empty ingredients", () => {
    const result = parseIngredients("");

    expect(result.ingredientCount).toBe(0);
    expect(result.allergens).toHaveLength(0);
    expect(result.emulsifierDetected).toBe(false);
    expect(result.sweetenerDetected).toBe(false);
  });

  it("should be case-insensitive", () => {
    const result = parseIngredients("WATER, MILK, WHEAT FLOUR, SOY LECITHIN");

    expect(result.allergens).toContain("milk");
    expect(result.allergens).toContain("gluten");
    expect(result.allergens).toContain("soy");
  });

  it("should detect PUFA oils (seed oils)", () => {
    const result = parseIngredients(
      "Water, wheat flour, sunflower oil, canola oil, sugar"
    );

    expect(result.pufaOilDetected).toBe(true);
    expect(result.detectedPufaOils).toContain("sunflower oil");
    expect(result.detectedPufaOils).toContain("canola oil");
  });

  it("should detect vegetable oil as PUFA", () => {
    const result = parseIngredients("Flour, water, vegetable oil, salt");

    expect(result.pufaOilDetected).toBe(true);
    expect(result.detectedPufaOils).toContain("vegetable oil");
  });

  it("should not flag PUFA when using other fats", () => {
    const result = parseIngredients(
      "Milk, butter, cream, coconut oil, olive oil"
    );

    expect(result.pufaOilDetected).toBe(false);
    expect(result.detectedPufaOils).toHaveLength(0);
  });
});
