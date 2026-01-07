import { NextRequest, NextResponse } from "next/server";
import { fetchProductByBarcode } from "@/lib/off";
import { analyseProduct } from "@/lib/analyse";
import { generatePersonaTakes } from "@/lib/personas";

// Force dynamic rendering for this API route
export const dynamic = "force-dynamic";

/**
 * API Route: Analyse product
 * Query params:
 *   - barcode: barcode number
 *   - ingredients: ingredients text (from photo)
 *   - nutritionText: nutrition table text (from photo, best effort)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const barcode = searchParams.get("barcode");
    const ingredientsParam = searchParams.get("ingredients");
    const nutritionText = searchParams.get("nutritionText");

    // Mode 1: Barcode lookup
    if (barcode) {
      const offData = await fetchProductByBarcode(barcode);

      if (!offData) {
        return NextResponse.json(
          { error: "Product not found in Open Food Facts database" },
          { status: 404 }
        );
      }

      const analysis = analyseProduct(
        { ...offData.product, barcode },
        offData.nutriments,
        offData.product.ingredientsText
      );

      const result = generatePersonaTakes(analysis);

      return NextResponse.json(result);
    }

    // Mode 2: Ingredients from photo
    if (ingredientsParam) {
      const analysis = analyseProduct(
        { productName: "Product from photo" },
        undefined,
        ingredientsParam
      );

      const result = generatePersonaTakes(analysis);

      return NextResponse.json(result);
    }

    // Mode 3: Nutrition table from photo (best effort - not fully implemented)
    if (nutritionText) {
      // For MVP, we'll just return a message about limitations
      return NextResponse.json({
        summary:
          "Nutrition table OCR is experimental. Please use barcode scan for accurate data.",
        personas: [],
      });
    }

    return NextResponse.json(
      { error: "No barcode or ingredients provided" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
