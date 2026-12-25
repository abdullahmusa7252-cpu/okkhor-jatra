# অক্ষরযাত্রা (Okkhor Jatra)

A gamified Bangla typing tutor for the **Bijoy** keyboard layout. It runs in the browser with plain HTML, CSS and JavaScript.

Live demo: [okkhorjatra.vercel.app](https://okkhorjatra.vercel.app/)

![Home screen](docs/screenshots/3-bright-home.png)

## Features
- 23 lessons that introduce letters a few at a time, up to conjuncts, vowels, numbers and sentences
- Every lesson has a second part, "Let's type", with lines that mix new letters with earlier lessons
- Highlighted on-screen keyboard with finger hints
- Paragraph practice with time, speed (WPM), correct words and accuracy, or paste your own text
- A round keyboard button on every page switches between the site's keyboard and your own Bangla software
- Works with an English keyboard (the site writes the Bangla) and, in paragraph practice, with installed Bangla software
- Buttons for sound on/off, light/dark mode and Bangla/English, remembered in the browser
- A new paragraph every time, in three difficulty levels and three lengths, with time-limit and word-limit modes, preset or custom amounts, mistake tracking and result graphs
- Zen mode: a full-page writing editor with formatting, Bijoy typing, an auto-saved draft and text download
- Stars, points, saved progress and a falling-letters game with every letter, sign, number, symbol and many words, which speeds up and penalises random key presses

## Run it
Open `index.html` in a browser. There is nothing to install or build. Fonts load from Google Fonts.

## Publish with GitHub Pages
1. Create a repository and upload the **contents** of this folder, so `index.html` is at the top level.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

## Project structure
| Path | What it holds |
|---|---|
| `index.html` | Page shell: notice bar, menu, footer |
| `css/style.css` | Colours, type, layout, light and dark themes |
| `js/keyboard.js` | Bijoy key map and conversion |
| `js/i18n.js` | English text for lesson and paragraph names |
| `js/lessons.js` | Lessons |
| `js/rain.js` | Letter rain game |
| `js/input.js` | Keyboard source menu and software typing |
| `js/drill.js` | The "Let's type" lines |
| `js/generator.js` | Random paragraphs by difficulty |
| `js/zen.js` | Zen mode editor |
| `assets/logo.png`, `assets/favicon.png` | Logo |
| `js/sound.js`, `assets/key.mp3` | Key-press sound |
| `js/app.js` | Screens, scoring, game, paragraph practice |
| `tests/typing.test.js` | Content and conversion checks (`node tests/typing.test.js`) |
| `docs/DESIGN.md` | How the design was built and changed |
| `docs/TYPING-ENGINE.md` | How Bijoy typing works here |
| `docs/history/` | Earlier design versions |

## Known limits
- Not yet tested with real Bijoy or Avro software.
- The keys for ও, ৗ, ৎ and ঃ should be checked against an official Bijoy chart.
- Phonetic layouts may count in-between letters as mistakes.
- Progress is stored only in the current browser.

## Credits
Key-press sound from a third-party clip (`ncprime-keyboard-typing-one-short-1-292590.mp3`), trimmed. It is not covered by the copyright line below.

© 2026 Abdullah, 262034025, Department of Software Engineering, Green University of Bangladesh. All rights reserved.
