"use client";

import Link from "next/link";
import { useState } from "react";

export default function HomePage() {
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client before showing interactive elements
  useState(() => {
    setIsClient(true);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Header */}
      <header className="pt-8 pb-6 px-4 text-center">
        <h1 className="text-4xl font-bold text-emerald-600 mb-2">
          PersonaBites
        </h1>
        <p className="text-gray-600">
          Scan food labels, get health persona takes
        </p>
      </header>

      {/* Main Actions */}
      <div className="px-4 py-8 max-w-lg mx-auto space-y-4">
        <Link
          href="/scan"
          className="block btn btn-primary text-center shadow-lg"
        >
          📷 Scan Barcode
        </Link>

        <Link
          href="/photo"
          className="block btn btn-primary text-center shadow-lg"
        >
          📸 Photo Ingredients
        </Link>

        <Link
          href="/photo?mode=nutrition"
          className="block btn btn-secondary text-center text-sm"
        >
          🔬 Nutrition Table (Beta)
        </Link>
      </div>

      {/* Info Section */}
      <div className="px-4 py-8 max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            How it works
          </h2>
          <div className="space-y-3 text-gray-600">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🩺</span>
              <div>
                <strong>7 Health Personas</strong>
                <p className="text-sm">
                  Get takes from Evidence Pragmatist, Diabetes-Focused,
                  Hypertension, Sports Nutritionist, Gut Microbiome, UPF
                  Sceptic, and Metabolic Health Advocate perspectives.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">🔍</span>
              <div>
                <strong>No Hallucinations</strong>
                <p className="text-sm">
                  Analysis based only on extracted data. Missing info? We tell
                  you clearly.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">💚</span>
              <div>
                <strong>Eating-Disorder Safe</strong>
                <p className="text-sm">
                  Neutral language, no weight-loss framing, no food shaming.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            Powered by{" "}
            <a
              href="https://world.openfoodfacts.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 hover:underline"
            >
              Open Food Facts
            </a>
          </p>
          <p className="mt-2">
            This app provides educational information only. Always consult
            healthcare professionals for medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
