"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { PersonaResult } from "@/lib/types";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export default function ResultsPage() {
  const [result, setResult] = useState<PersonaResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedPersonas, setExpandedPersonas] = useState<Set<string>>(
    new Set()
  );
  const searchParams = useSearchParams();

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError(null);

        const barcode = searchParams.get("barcode");
        const ingredients = searchParams.get("ingredients");
        const nutritionText = searchParams.get("nutritionText");

        if (!barcode && !ingredients && !nutritionText) {
          setError("No data provided");
          return;
        }

        // Build query params
        const params = new URLSearchParams();
        if (barcode) params.set("barcode", barcode);
        if (ingredients) params.set("ingredients", ingredients);
        if (nutritionText) params.set("nutritionText", nutritionText);

        const response = await fetch(`/api/analyse?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Analysis failed");
        }

        const data = await response.json();
        setResult(data);
      } catch (err) {
        console.error("Failed to analyse:", err);
        setError(
          "Failed to analyse product. Please try again or check your connection."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [searchParams]);

  const togglePersona = (personaId: string) => {
    const newExpanded = new Set(expandedPersonas);
    if (newExpanded.has(personaId)) {
      newExpanded.delete(personaId);
    } else {
      newExpanded.add(personaId);
    }
    setExpandedPersonas(newExpanded);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          <p className="mt-4 text-gray-600">Analysing...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="px-4 py-4 flex items-center gap-4">
            <Link href="/" className="text-emerald-600 text-xl">
              ←
            </Link>
            <h1 className="text-xl font-semibold">Error</h1>
          </div>
        </header>
        <div className="px-4 py-8 max-w-lg mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
            <p className="font-semibold mb-2">Analysis Failed</p>
            <p className="text-sm">{error || "Unknown error occurred"}</p>
          </div>
          <Link href="/" className="block mt-6 text-center btn btn-primary">
            Try Again
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-emerald-600 text-xl">
            ←
          </Link>
          <h1 className="text-xl font-semibold">Analysis</h1>
        </div>
      </header>

      <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
        {/* Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-lg text-gray-800">{result.summary}</p>
        </div>

        {/* Persona Takes */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Persona Takes
          </h2>

          {result.personas.map((persona) => (
            <div
              key={persona.personaId}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              {/* Persona Header */}
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{persona.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {persona.personaName}
                    </h3>
                    <p className="mt-2 text-gray-700 leading-relaxed">
                      {persona.take}
                    </p>
                    {persona.confidenceNote && (
                      <p className="mt-2 text-sm text-amber-600 italic">
                        {persona.confidenceNote}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Why? Section */}
              <button
                onClick={() => togglePersona(persona.personaId)}
                className="w-full px-5 py-3 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors flex items-center justify-between"
              >
                <span>Why?</span>
                <span className="text-xl">
                  {expandedPersonas.has(persona.personaId) ? "−" : "+"}
                </span>
              </button>

              {expandedPersonas.has(persona.personaId) && (
                <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                    Based on:
                  </p>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {persona.whyFlags.map((flag, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-600 mt-0.5">•</span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Link href="/" className="flex-1 btn btn-primary text-center">
            Scan Another
          </Link>
        </div>

        {/* Disclaimer */}
        <div className="text-xs text-gray-500 text-center pt-4">
          <p>
            This analysis is for educational purposes only. Always consult
            healthcare professionals for medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
