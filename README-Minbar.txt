MINBAR CLASSROOM — QUICK START

1. Extract the ZIP folder.
2. Start the local server:
   - macOS: double-click "Start Minbar.command" (if blocked, right-click > Open).
   - Windows: double-click "Start Minbar.bat".
   - Or run: python3 -m http.server 8000
3. Open Google Chrome and visit:
   http://localhost:8000/minbar_classroom.html
4. Allow microphone access ONCE for localhost. Chrome remembers the permission for this origin. Avoid opening the HTML as file:// because browser permission persistence is inconsistent there.
5. Add your Gemini API key in Settings. Model: gemini-3.5-flash-lite.

LOCAL STORAGE
- Saved lessons, dictionary cache and notes stay in this browser's IndexedDB on this computer.
- API key is stored in this browser's localStorage. Do not use a personal key on a public/shared PC.
- The trilingual Urdu–Roman Urdu–English high-confidence lexicon downloads on first online launch and is cached locally for later use.
- TTS uses the browser/OS speechSynthesis voices. Urdu voice availability depends on installed Chrome/OS voices; if no Urdu voice is installed, the Urdu read-aloud button may be silent or use a fallback voice.
- Speech recognition is a separate browser feature and may require an internet connection. TTS itself uses the browser's built-in speech engine.

DICTIONARY DATA NOTES
The app uses the high-confidence tier of Moiz Rauf & Sebastian Pado's Urdu–Roman Urdu–English trilingual lexicon. The published repository describes 5,916 terms overall and includes a separate 1,000-pair human-annotated gold set. The lexicon is computationally generated, so treat it as a fast lookup aid, not an authoritative scholarly dictionary.

A separate Roman Urdu dictionary by Smat26 has Roman Urdu headwords with English glosses. It is not a corpus of full Roman Urdu explanatory paragraphs. Likewise, Urdu Lughat is a Wiktionary-derived Urdu dictionary, not a ready-made Roman Urdu explanation dataset. The app therefore does not invent a local Roman Urdu explanation when the dataset lacks one; it clearly labels the limitation. AI is used only after a local word lookup misses.

EXTERNAL LINKS / SOURCES
- Trilingual lexicon: https://github.com/MoizRauf/Urdu--Roman-Urdu--English--Dictionary
- Roman Urdu dictionary: https://github.com/Smat26/Roman-Urdu-Dataset
- Urdu Lughat: https://lughat.danixsoft.com/
