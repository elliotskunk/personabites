"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { extractTextFromImage, cleanExtractedText } from "@/lib/ocr";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export default function PhotoPage() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "ingredients";

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const imageUrl = URL.createObjectURL(file);
    setImage(imageUrl);

    try {
      setIsProcessing(true);
      const result = await extractTextFromImage(file);
      const cleaned = cleanExtractedText(result.text);
      setExtractedText(cleaned);

      if (result.confidence < 60) {
        setError(
          "OCR confidence is low. Please review and correct the extracted text."
        );
      }
    } catch (err) {
      console.error("OCR failed:", err);
      setError(
        "Failed to extract text. Please try a clearer photo or enter text manually."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = () => {
    if (!extractedText.trim()) return;

    const params = new URLSearchParams();
    if (mode === "nutrition") {
      params.set("nutritionText", extractedText);
    } else {
      params.set("ingredients", extractedText);
    }
    router.push(`/results?${params.toString()}`);
  };

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-emerald-600 text-xl">
            ←
          </Link>
          <h1 className="text-xl font-semibold">
            {mode === "nutrition" ? "Nutrition Table" : "Photo Ingredients"}
          </h1>
        </div>
      </header>

      <div className="px-4 py-6 max-w-lg mx-auto space-y-6">
        {/* File Input (Hidden) */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Capture Button */}
        {!image && (
          <div className="space-y-4">
            <button onClick={handleCapture} className="w-full btn btn-primary shadow-lg">
              📸 Take Photo / Upload
            </button>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
              <strong>Tips for best results:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>Good lighting, avoid shadows</li>
                <li>Hold camera steady and close enough to read text</li>
                <li>Capture entire ingredients list</li>
                <li>Flat surface works better than curved packaging</li>
              </ul>
            </div>
          </div>
        )}

        {/* Preview & Processing */}
        {image && (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={image}
                alt="Captured"
                className="w-full rounded-lg shadow-md"
              />
              <button
                onClick={() => {
                  setImage(null);
                  setExtractedText("");
                  setError(null);
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>

            {isProcessing && (
              <div className="text-center py-4">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2 text-gray-600">Extracting text...</p>
              </div>
            )}

            {!isProcessing && extractedText && (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">
                  Extracted Text (please review and correct):
                </label>
                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm"
                />

                {error && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-yellow-800 text-sm">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!extractedText.trim()}
                  className="w-full btn btn-primary"
                >
                  Analyse →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
