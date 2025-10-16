# RecipeVision — Hybrid AI + Offline Recipe Generator

**What**: A small recipe website that uses a hybrid approach:
- Offline recipes & local generation (free)
- Optional AI-powered recipes via OpenAI when you enable `Use AI` and set an API key in Netlify.

## Files
- `index.html` — main site
- `styles.css` — styling (dark theme)
- `script.js` — client logic and fallback
- `functions/generate.js` — Netlify serverless function that talks to OpenAI (server-side; requires OPENAI_API_KEY)

## How it works
- By default the site uses offline data (no cost).
- Toggle **Use AI** to call the serverless function `/.netlify/functions/generate`.
- The Netlify function requires an environment variable `OPENAI_API_KEY`. Never place your API key in client JS.

## Deploy to GitHub + Netlify (step-by-step)
1. Create a GitHub repository (e.g. `RecipeVision`) and push all files.
   ```bash
   git init
   git add .
   git commit -m "RecipeVision initial"
   git remote add origin https://github.com/<yourname>/<repo>.git
   git push -u origin main
   ```
2. On Netlify:
   - New site → Import from Git → choose your repo.
   - Build command: **leave empty** (static site). Publish directory: `/` (root).
   - Go to "Site settings" → "Build & deploy" → "Environment" → Add variable:
     - Key: `OPENAI_API_KEY`
     - Value: your OpenAI API key (if you want to enable AI)
   - Deploy the site.
3. Once deployed:
   - Open your site URL.
   - Toggle **Use AI** and try generating a recipe. If `OPENAI_API_KEY` is not set, the client will fall back to offline recipes.

## Notes & Security
- **Do not** embed your OpenAI API key in client-side code. Use Netlify environment variables or another server.
- The serverless function uses the key on the server side (Netlify Functions).
- You can change the OpenAI model in `functions/generate.js` (e.g. `gpt-4o-mini` or any model you prefer).

## Customize
- Add more offline recipes to `script.js`.
- Improve the Netlify function for image generation or richer JSON parsing.
- Add a backend if you want usage limits, user accounts, or logging.

Enjoy — push to GitHub and connect to Netlify. If you want, I can also:
- Create a ready zip with all files (done here),
- Or generate a deployable branch and give exact git commands to run locally.
