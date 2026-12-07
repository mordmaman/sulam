# Sulam סֻלָּם · Chumash revision

A revision game for **Bereshit 28:1 – 29:10** (Yaakov leaves home, the dream of the ladder, meeting Rachel at the well).
Each right answer climbs a rung of Yaakov's ladder.

**Play:** https://mordmaman.github.io/sulam/

## What's in it

The six parts of the test, each with its own practice round:

1. **תרגום הפסוקים** – what Hebrew phrases and key words mean (both ways), plus match-ups
2. **מי אמר למי** – who said it, and to whom
3. **על מי או מה נאמר** – who or what a phrase is about
4. **תרגום והבנת רש״י** – Rashi: what he asks, what he answers, and what his words mean
5. **תרגום והבנת מפרשים** – Sforno, Ramban and Ibn Ezra (switch off any your class didn't learn)
6. **מה למדנו ומאיפה** – a lesson and the words it comes from, both ways

Also: **Learn the pesukim** (word by word, tap to reveal, with every Rashi and mefaresh on that pasuk),
**Story in order**, and a 12-question **Mock test** drawn from all six parts.

Questions you get wrong come back later in the round, and questions you haven't mastered come up more often.
Progress is saved on the device.

## Reading settings (the **Aa** button)

- **Easy-read** switches everything below on in one go
- English letters: Atkinson Hyperlegible, or OpenDyslexic
- Hebrew letters: Chumash (Noto Serif Hebrew), Plain (Noto Sans Hebrew) or Round (Varela Round).
  There isn't a free Hebrew dyslexia font, so Easy-read uses the rounded font with bigger letters and more space
- Rashi in square letters or Rashi script
- Text size, background tint (cream, white, blue, green), extra spacing, trop on/off
- Read-aloud buttons (uses the device's voices; Hebrew needs a Hebrew voice installed)
- Sephardi or Ashkenazi spellings (Betuel / Besuel, Beit El / Beis El …)

Hashem's names are printed as ה׳, אֱלֹקִים and קֵל שַׁ-דַּי.

## Editing the content

Everything is in **`data.js`**: pesukim (with trop, split into phrases), key words, the questions for each part, Rashi
and mefarshim with English explanations, and the story steps. In a question's `o` list the **first** option is the
right one; the game shuffles them.

After editing, run:

```
node tests/check.js        # every quote is really in its pasuk, phrases add up, ids are unique
python3 tests/ui.py        # plays every part in headless Chrome and saves screenshots (needs Playwright)
```

Then bump `VERSION` in `sw.js` so installed copies update.

## Files

`index.html` (the game), `data.js` (content), `heb.js` (Hebrew helpers), `sw.js` + `manifest.json` + `icons/`
(installable, works offline), `fonts/` (all SIL Open Font License, see `fonts/LICENSE-OFL.txt`).

## Sources

Hebrew texts from [Sefaria](https://www.sefaria.org): the pesukim from *Miqra according to the Masorah* (CC-BY-SA),
Rashi from the Rosenbaum–Silbermann edition, Sforno and Ramban from the Sefaria Vocalized Edition, Ibn Ezra from the
Piotrkow edition. Rashi and the mefarshim are quoted in short excerpts; all the English is written fresh for this game.
