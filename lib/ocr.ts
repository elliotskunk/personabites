/**
 * OCR EXTRACTION
 * Uses Tesseract.js for client-side OCR
 */

// Tesseract types
export interface OCRResult {
  text: string;
  confidence: number;
}

/**
 * Extract text from image using Tesseract.js
 * This runs in the browser
 */
export async function extractTextFromImage(
  imageFile: File | Blob
): Promise<OCRResult> {
  // Dynamic import for client-side only
  const Tesseract = await import("tesseract.js");

  try {
    const result = await Tesseract.recognize(imageFile, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text") {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    return {
      text: result.data.text,
      confidence: result.data.confidence,
    };
  } catch (error) {
    console.error("OCR failed:", error);
    throw new Error("Failed to extract text from image");
  }
}

/**
 * Clean up extracted text (remove extra whitespace, etc.)
 */
export function cleanExtractedText(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");
}
