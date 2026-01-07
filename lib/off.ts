/**
 * OPEN FOOD FACTS API CLIENT
 * Fetches product data from the Open Food Facts public database
 */

import type { ProductData, Nutriments } from "./types";

const OFF_API_BASE = "https://world.openfoodfacts.org/api/v2";

// In-memory cache for session (simple Map)
const cache = new Map<string, OFFProductResponse>();

export interface OFFProductResponse {
  status: number;
  product?: {
    product_name?: string;
    brands?: string;
    quantity?: string;
    categories?: string;
    ingredients_text?: string;
    image_url?: string;
    nutriments?: {
      "energy-kcal_100g"?: number;
      "fat_100g"?: number;
      "saturated-fat_100g"?: number;
      "carbohydrates_100g"?: number;
      "sugars_100g"?: number;
      "fiber_100g"?: number;
      "proteins_100g"?: number;
      "salt_100g"?: number;
      "sodium_100g"?: number;
    };
    additives_tags?: string[];
    nova_group?: number;
  };
}

/**
 * Fetch product by barcode from Open Food Facts
 */
export async function fetchProductByBarcode(
  barcode: string
): Promise<{ product: ProductData; nutriments?: Nutriments } | null> {
  // Check cache first
  if (cache.has(barcode)) {
    const cached = cache.get(barcode)!;
    return parseOFFResponse(cached);
  }

  try {
    const response = await fetch(`${OFF_API_BASE}/product/${barcode}.json`, {
      headers: {
        "User-Agent": "PersonaBites/0.1.0 (Health education app)",
      },
    });

    if (!response.ok) {
      console.error("OFF API error:", response.status);
      return null;
    }

    const data: OFFProductResponse = await response.json();

    // Cache the response
    cache.set(barcode, data);

    return parseOFFResponse(data);
  } catch (error) {
    console.error("Failed to fetch from Open Food Facts:", error);
    return null;
  }
}

/**
 * Parse OFF response into our internal types
 */
function parseOFFResponse(
  data: OFFProductResponse
): { product: ProductData; nutriments?: Nutriments } | null {
  if (data.status !== 1 || !data.product) {
    return null;
  }

  const offProduct = data.product;

  const product: ProductData = {
    productName: offProduct.product_name,
    brands: offProduct.brands,
    quantity: offProduct.quantity,
    categories: offProduct.categories,
    ingredientsText: offProduct.ingredients_text,
    imageUrl: offProduct.image_url,
  };

  let nutriments: Nutriments | undefined;

  if (offProduct.nutriments) {
    nutriments = {
      energyKcal: offProduct.nutriments["energy-kcal_100g"],
      fat: offProduct.nutriments["fat_100g"],
      saturatedFat: offProduct.nutriments["saturated-fat_100g"],
      carbohydrates: offProduct.nutriments["carbohydrates_100g"],
      sugars: offProduct.nutriments["sugars_100g"],
      fibre: offProduct.nutriments["fiber_100g"],
      proteins: offProduct.nutriments["proteins_100g"],
      salt: offProduct.nutriments["salt_100g"],
      sodium: offProduct.nutriments["sodium_100g"],
    };
  }

  return { product, nutriments };
}

/**
 * Clear the cache (useful for testing)
 */
export function clearCache() {
  cache.clear();
}
