# Setup Instructions

## Prerequisites

- Node.js 18+ (or 20+ recommended)
- npm or yarn
- A modern browser (Chrome, Firefox, Safari, Edge)

## Installation

1. **Clone the repository** (if not already done):
```bash
git clone <your-repo-url>
cd personabites
```

2. **Install dependencies**:
```bash
npm install
```

This will install all required packages including:
- Next.js 14
- React 18
- Tailwind CSS
- @zxing/browser (barcode scanning)
- tesseract.js (OCR)
- Vitest (testing)
- TypeScript

3. **Create environment file** (optional):
```bash
cp .env.example .env.local
```

Edit `.env.local` if you want to enable LLM-powered persona takes:
```bash
ANTHROPIC_API_KEY=your-key-here
```

**Note**: The app works perfectly fine without an API key using deterministic templates!

## Running the App

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The app will hot-reload as you make changes.

### Production Build

```bash
npm run build
npm start
```

This creates an optimized production build.

### Running Tests

```bash
npm test
```

To run tests in watch mode:
```bash
npm test -- --watch
```

## Testing on Mobile

To test on a physical mobile device:

1. Find your local IP address:
   - macOS/Linux: `ifconfig | grep inet`
   - Windows: `ipconfig`

2. Start the dev server:
   ```bash
   npm run dev
   ```

3. On your mobile device, navigate to:
   ```
   http://YOUR-IP-ADDRESS:3000
   ```

4. For HTTPS (required for camera on some devices):
   - Use ngrok: `ngrok http 3000`
   - Or deploy to Vercel (see below)

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow prompts to link your project

### Other Platforms

The app is a standard Next.js app and can be deployed to:
- Netlify
- Railway
- Fly.io
- Any Node.js hosting platform

## PWA Icons

For a complete PWA experience, generate proper icons:

1. Create a logo/icon design (512x512px recommended)
2. Use a tool like:
   - https://realfavicongenerator.net/
   - https://www.pwabuilder.com/imageGenerator
3. Replace `public/icon-192.png` and `public/icon-512.png`

## Troubleshooting

### Camera not working

- **HTTPS required**: Most browsers require HTTPS for camera access
- **Permissions**: Check browser permissions for camera access
- **Alternative**: Use manual barcode entry

### OCR not extracting text

- Ensure good lighting
- Hold camera steady
- Take photo closer to text
- Use the edit box to manually correct

### Build errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Tests failing

```bash
# Clear test cache
npx vitest run --no-cache
```

## Development Tips

### Hot Reload Not Working?

Make sure you're editing files inside the project directory and that your editor has proper file watching enabled.

### TypeScript Errors?

```bash
# Check types
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

## Environment Variables

Available environment variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | No | - | Claude API key for LLM-powered takes |
| `NEXT_PUBLIC_APP_NAME` | No | PersonaBites | App display name |

## Next Steps

1. Test with real products in your local shop
2. Gather feedback from users
3. Customize personas to your needs
4. Add more allergen support
5. Improve OCR preprocessing

## Support

For issues or questions:
- Check the README.md for detailed documentation
- Review example barcodes in the app
- Open an issue on GitHub
