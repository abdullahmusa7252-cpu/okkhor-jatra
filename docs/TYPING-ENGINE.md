# Typing engine

The code is in `js/keyboard.js`.

## The problem
Unicode stores Bangla in reading order, but Bijoy types it in visual order.

| Word | Keys pressed |
|---|---|
| কি | D (ি), J (ক) |
| কো | C (ে), J (ক), F (া) |
| আ | G (link), F (া) |
| কর্ম | J (ক), M (ম), Shift+A (reph) |
| প্রেম | C (ে), R (প), Z (্র), M (ম) |

## Two directions
- `keys(text)` turns a word into the keys to press. Lessons and key hints use it.
- `feed(state, key)` turns key presses back into Unicode. Paragraph practice uses it.

The test checks that one reverses the other for every word in the lessons and paragraphs.

## English keyboard or Bangla software
Physical keys are read by position (`event.code`). In paragraph practice, "auto" mode leaves input alone when the browser reports Bangla characters or an input method, so installed software can type directly. A menu lets the learner force either mode.
