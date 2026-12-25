# অক্ষরযাত্রা (Okkhor Jatra)

A gamified Bangla typing tutor for the **Bijoy** keyboard layout. It runs in the browser with plain HTML, CSS and JavaScript.

![Home screen](docs/screenshots/3-bright-home.png)

## Features
- 23 lessons that introduce letters a few at a time, up to conjuncts, vowels, numbers and sentences
- Highlighted on-screen keyboard with finger hints
- Paragraph practice with time, speed (WPM), correct words and accuracy, or paste your own text
- Works with an English keyboard (the site writes the Bangla) and, in paragraph practice, with installed Bangla software
- Buttons for sound on/off, light/dark mode and Bangla/English, remembered in the browser
- Random paragraphs in three lengths, an editable timer, mistake tracking and result graphs
- Stars, points, saved progress and a falling-letters game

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
| `js/lessons.js` | Lessons and paragraphs |
| `js/sound.js`, `assets/key.mp3` | Key-press sound |
| `js/app.js` | Screens, scoring, game, paragraph practice |
| `tests/typing.test.js` | Content and conversion checks (`node tests/typing.test.js`) |
| `docs/DESIGN.md` | How the design was built and changed |
| `docs/TYPING-ENGINE.md` | How Bijoy typing works here |
| `docs/history/` | Earlier design versions |

## Known limits
- Not yet tested with real Bijoy or Avro software.
- The keys for ও, ৗ, ৎ and ঃ should be checked against an official Bijoy chart.
- Lessons and the game expect Bangla software to be switched off.
- Progress is stored only in the current browser.

## Credits
Key-press sound from a third-party clip (`ncprime-keyboard-typing-one-short-1-292590.mp3`), trimmed. It is not covered by the copyright line below.

© 2026 Abdullah, 262034025 , Department of Software Engineering, Green University of Bangladesh. All rights reserved.
