# Minbar Classroom

A three-file, browser-based teaching app with a dark slate / emerald classroom layout.

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — all visual styling, responsive two-column TV layout, and fonts.
- `app.js` — 194-entry built-in offline dictionary, speech recognition, Gemini fallback, local cache, daily quota estimate, concept history, TTS, and keyboard shortcuts.

## Run locally

Microphone permissions are most reliable on `localhost` (rather than opening the HTML file directly).

**macOS / Linux**

```bash
python3 -m http.server 8000
```

**Windows**

```bat
py -m http.server 8000
```

Then open <http://localhost:8000> in Chrome.

## Gemini setup

Open Settings (⚙), paste a Gemini API key, and save it. The app calls `gemini-3.5-flash-lite` only when a term is absent from both the built-in dictionary and the local AI-result cache. The key and AI cache remain in this browser's `localStorage`.

## Offline-first dictionary

The built-in dictionary contains 194 common Islamic Studies, Quranic, ethical, and everyday concepts. Lookup checks English, Roman Urdu, Urdu script, and vocalized-script aliases before using Gemini. Built-in and cached hits use zero API requests. Roman Urdu explanations are included with each built-in entry.

The vocalized forms are a learning aid, not a substitute for a qualified Arabic/Urdu language review. Full harakaat can be context-dependent, and speech recognition can mishear similar letters. The app only applies its limited س/ص, ق/ك, ز/ذ, ت/ط correction when the corrected spelling matches a built-in entry.

## Daily quota tracker

The app keeps a date-keyed local estimate in `localStorage`, with a default allowance of 1,500 requests/day. It counts each Gemini request attempt and estimates input/output tokens from text length. This is **not Google's live quota balance** and does not guarantee that the account's actual quota is 1,500; actual limits depend on the Google AI account, project, model availability, and current rate limits. Use Settings → Reset Counter to reset the local estimate manually.

## Browser notes

- Speech recognition works best in Chrome and may require an internet connection depending on browser implementation.
- Pronunciation uses browser-native speech synthesis; available Urdu voices depend on the operating system and browser.
- The Indo-Pak-style Harakaat display requests the Amiri Quran font from Google Fonts, with local font-family fallbacks. Noto Nastaliq Urdu is used for Urdu script.
- No images are generated or embedded; the removed visual learning panel is not part of this build.
