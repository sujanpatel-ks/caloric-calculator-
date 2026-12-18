<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/18vIiQdeX1rAI7IMK7artNStlW-kNRvza

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm ci`
2. You can open the tracker and edit your daily goal without a key. For local AI calculations and meal suggestions, set `GEMINI_API_KEY` in `.env.local`. Vite embeds this value in the browser bundle, so keep real keys out of published builds.
3. Run the app:
   `npm run dev`

## Test startup without a key

Leave `GEMINI_API_KEY` unset in the shell and local environment files when building. The test starts a production preview and checks goal editing and both AI forms without contacting Gemini.

```sh
npx playwright install --only-shell chromium
npm run build
npm test
```
