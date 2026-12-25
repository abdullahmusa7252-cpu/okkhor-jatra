# Design notes

## Goals
1. A beginner always knows the next key.
2. Bangla letters are large and readable.
3. Practice screens stay calm; decoration belongs on the home page.

## How the design changed
An initial prototype used the National (Jatiyo) layout. It moved to Bijoy, and that version is the first one kept here.

### Version 1: rounded cards
![Version 1](screenshots/1-cards-home.png)

Green-tinted cards, stat tiles, XP levels and badges. It had all the game features, but looked generic. File: `history/v1-bijoy-cards.html`.

### Version 2: school notebook
![Version 2](screenshots/2-notebook-home.png)

Ruled lines, a red margin and a contents-style lesson list, borrowed from the Bangladeshi খাতা. Paragraph practice was added here. File: `history/v2-notebook.html`.

### Version 3: bright product style (current)
![Version 3](screenshots/3-bright-home.png)

Ideas taken from a screenshot of the Framer website. Only the style was borrowed, with no logo, images or text.

| Idea from the reference | How it was applied |
|---|---|
| Black announcement strip | `.notice`, linking to paragraph practice |
| White menu with pill buttons | `nav`, with the current tab shaded |
| Very large heavy headline | `.hero h1`, Anek Bangla 800, sized with `clamp()` |
| Soft colour glow | Three `radial-gradient` layers on `.hero` |
| Primary and secondary pill buttons | `.go` in blue, plain white beside it |
| Tilted app mockup | `.mock`, a CSS 3D rotation of a practice screen |
| Colourful image cards | Floating `.chip` letter tiles and lesson `.art` headers |

### Paragraph practice
![Paragraph practice](screenshots/4-paragraph.png)

## Colour
Colours are CSS variables at the top of `css/style.css`, with a second set for dark mode.

| Token | Light value | Use |
|---|---|---|
| `--ink` | `#17181a` | Text |
| `--blue` | `#1570e0` | Main buttons, next key, focus |
| `--ok` | `#137a45` | Correct input |
| `--red` | `#d0342c` | Mistakes |
| `--mark` | `#ffe27a` | Current word |

The four lesson stages each have their own gradient (`.c0` to `.c3`).

## Type
- **Anek Bangla** for headings, letters and keys
- **Hind Siliguri** for body text

## Layout and responsiveness
- Home content is up to 1120px wide; practice screens are 900px for focus.
- Below 760px the hero stacks into one column.
- Below 520px the keys and floating tiles shrink.

## Accessibility
- Visible focus outline on buttons, menus and text boxes
- Animations stop when "reduce motion" is on
- Mistakes in paragraphs get a wavy underline as well as red
