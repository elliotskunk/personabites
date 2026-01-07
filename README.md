# PersonaBites MVP

**PersonaBites** is a mobile-first PWA that lets users scan food barcodes or upload photos of ingredient labels to receive health-focused "takes" from 6 distinct personas.

## 🎯 Core Principles

1. **No hallucinated nutrition data** – Personas comment only on extracted/confirmed data
2. **Deterministic analysis first** – Feature flags computed in code; LLM only for phrasing
3. **Eating-disorder safe language** – No weight-loss framing, no food shaming, neutral phrasing
4. **Works without paid APIs** – Uses Open Food Facts (free) + optional Anthropic LLM
5. **Transparency** – Every persona take shows "Why?" with exact flags used

## 🚀 Quick Start

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

### Run Tests

```bash
npm test
```

## 📱 Features

### Three Modes

1. **Barcode Scan** – Uses device camera + Open Food Facts API
2. **Photo Ingredients** – OCR extraction with Tesseract.js
3. **Nutrition Table (Beta)** – Experimental OCR for nutrition facts

### Seven Health Personas

Each persona provides 1-2 line takes (max 240 chars) based on deterministic analysis:

| Persona | Icon | Focus |
|---------|------|-------|
| **Evidence Pragmatist** | 🩺 | NHS-style guidance: saturated fat, sugar, salt, fibre |
| **Diabetes-Focused** | 🩸 | Carbs, sugars, fibre, glycaemic impact |
| **Hypertension-Focused** | ❤️ | Salt/sodium, processed meats |
| **Sports Nutritionist** | 💪 | Protein, energy density, timing hints |
| **Gut Microbiome Nerd** | 🦠 | Fibre, emulsifiers, sweeteners, diversity |
| **UPF Sceptic** | 🥬 | Ingredient count, additives, processing markers |
| **Metabolic Health Advocate** | 🔥 | PUFA oils (seed oils), emulsifiers, simple ingredients |

## 🧠 How Analysis Works

### 1. Data Extraction

- **Barcode**: Fetches from Open Food Facts API
- **Photo**: OCR with Tesseract.js (user can edit extracted text)

### 2. Feature Extraction (`lib/analyse.ts`)

Computes deterministic flags from raw data:

- Nutrient tiers (sugar, salt, saturated fat, fibre, protein, energy)
- Ingredient count
- Additive/E-number detection
- Emulsifiers, sweeteners, UPF markers
- PUFA oils detection (seed/vegetable oils)
- Allergen detection
- Processed meat hints

### 3. Persona Generation (`lib/personas.ts`)

Each persona has a rubric that maps feature flags to templated text. If `ANTHROPIC_API_KEY` is set, the app can optionally use Claude Haiku for more natural phrasing (while still enforcing character limits and safety constraints).

**Fallback**: If no LLM key is provided, deterministic templates are used (still very functional!).

## 📊 Thresholds

All nutrient thresholds are defined in `lib/thresholds.ts` based on UK NHS/FSA guidelines:

| Nutrient | Low | High | Unit |
|----------|-----|------|------|
| Sugar | ≤5 | ≥22.5 | g/100g |
| Salt | ≤0.3 | ≥1.5 | g/100g |
| Saturated Fat | ≤1.5 | ≥5 | g/100g |
| Fibre | <3 (low) | ≥6 (high) | g/100g |
| Protein | <5 (low) | ≥20 (high) | g/100g |
| Energy | <100 (low) | ≥400 (high) | kcal/100g |

## 🧪 Example Barcodes

Try these in the app (all exist in Open Food Facts):

1. **3017620422003** – Nutella (Ferrero)
   - Expect: High sugar, high saturated fat warnings

2. **5000159407236** – Walkers Ready Salted Crisps
   - Expect: High salt, UPF markers

3. **8076809513838** – Barilla Penne Rigate Pasta
   - Expect: Low sugar/salt, simple ingredients

4. **5449000000996** – Coca-Cola (330ml can)
   - Expect: Very high sugar, diabetes/pragmatist warnings

5. **5000168073903** – Tesco Wholemeal Bread
   - Expect: Higher fibre, whole grain positives

## 🔧 Project Structure

```
personabites/
├── app/                    # Next.js app router
│   ├── page.tsx           # Home page
│   ├── scan/              # Barcode scanner
│   ├── photo/             # Photo upload + OCR
│   ├── results/           # Analysis results
│   ├── api/
│   │   └── analyse/       # API route for analysis
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── lib/                    # Core logic
│   ├── thresholds.ts      # Nutrient thresholds
│   ├── types.ts           # TypeScript types
│   ├── parseIngredients.ts # Ingredient parsing
│   ├── analyse.ts         # Feature extraction
│   ├── personas.ts        # Persona rubrics
│   ├── off.ts             # Open Food Facts client
│   ├── ocr.ts             # Tesseract OCR wrapper
│   └── llm.ts             # LLM abstraction (optional)
├── public/
│   └── manifest.json      # PWA manifest
├── package.json
├── next.config.js
├── tailwind.config.ts
└── vitest.config.ts
```

## 🧩 Adding a New Persona

1. Open `lib/personas.ts`
2. Add a new function following the pattern:

```typescript
function myNewPersona(analysis: AnalysisResult): PersonaTake {
  const { features, hasNutrition } = analysis;
  const whyFlags: string[] = [];
  let take = "";

  // Your logic here based on features.sugarTier, etc.
  if (features.sugarTier === "high") {
    take = "Your persona's take on high sugar...";
    whyFlags.push(`Sugar: high (${analysis.nutriments?.sugars}g/100g)`);
  }

  return {
    personaId: "my-new-persona",
    personaName: "My New Persona",
    icon: "🎭",
    take,
    whyFlags,
  };
}
```

3. Add it to the `generatePersonaTakes` function:

```typescript
const personas: PersonaTake[] = [
  evidencePragmatist(analysis),
  diabetesFocused(analysis),
  // ... other personas
  myNewPersona(analysis), // Add here
];
```

## 🌐 PWA Support

The app includes a `manifest.json` for installability. To test PWA features:

1. Build and serve: `npm run build && npm start`
2. Open in Chrome/Edge and check for "Install" prompt
3. On mobile, use "Add to Home Screen"

Note: You'll need to add icon files (`icon-192.png`, `icon-512.png`) to the `public/` directory for full PWA support. For MVP, these are referenced but not included.

## 🔐 Environment Variables

Create a `.env.local` file:

```bash
# Optional: for LLM-powered persona takes
ANTHROPIC_API_KEY=sk-ant-...

# Public app name
NEXT_PUBLIC_APP_NAME=PersonaBites
```

**Without `ANTHROPIC_API_KEY`**: The app uses deterministic templates (works great!).

**With `ANTHROPIC_API_KEY`**: Personas get more natural phrasing via Claude Haiku.

## 🚨 Known Limitations

1. **OCR Accuracy**: Tesseract.js is decent but not perfect. Users can edit extracted text.
2. **Nutrition Table OCR**: Marked as "Beta" – structured table extraction is hard. Use barcode mode for accuracy.
3. **Open Food Facts Coverage**: Not all products are in the database. UK products have good coverage.
4. **No Offline Mode**: Requires internet for barcode lookups and LLM calls (if enabled).

## 🧪 Testing

Tests are written with Vitest:

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests in watch mode
npm test -- --watch
```

Test files are in `lib/__tests__/`:
- `thresholds.test.ts` – Tier calculation logic
- `parseIngredients.test.ts` – Ingredient parsing
- `analyse.test.ts` – Feature extraction

## 📝 Disclaimer

**This app is for educational purposes only.** It does not provide medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals for medical decisions.

## 🤝 Contributing

This is an MVP. Contributions welcome:

- Better OCR preprocessing
- More personas (Keto, FODMAP, etc.)
- Improved threshold calibration
- Offline mode with IndexedDB caching
- Better PWA icons and splash screens

## 📜 License

MIT License – see LICENSE file for details.

## 🙏 Acknowledgements

- **Open Food Facts** for the incredible free product database
- **Tesseract.js** for client-side OCR
- **Anthropic Claude** for optional LLM-powered phrasing
- **Next.js** and **Tailwind CSS** for the framework

---

Built with ❤️ for healthier, more informed food choices. No food shaming, just data.
