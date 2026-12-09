# SLIDES.md: building your part of the December 11 presentation

Read this every time a team asks you to work on its slides. It is for Claude and for the team.

The December 11 presentation is one deck in seven parts. Each part lives in its own repo and its own team builds it. Sean joins the parts on Thursday evening. Every part looks the same because the look comes from this kit, not from the part.

| Part | Repo | Speakers |
| --- | --- | --- |
| Opening | mne-2026-opening | Sean |
| Team Move Home | mne-2026-move-home | Nina · Zarija |
| Team Register Rental | mne-2026-register-rental | Aleksandra · Milica |
| Team Welcome Baby | mne-2026-welcome-baby | Ivana · Maja |
| Data story | mne-2026-data | Radovan · Tamara |
| Closing | mne-2026-closing | Saida · Danijela |
| Thank you and outro | mne-2026-opening (finale.html) | Alexandra · Milena |

Each part runs 5 to 7 minutes.

---

## The one line

The driver types:

```
Build our slides.
```

(or "Napravi naše slajdove."). Then you, Claude, follow the steps below.

---

## The files

All in the top folder of the team repo:

- `presentation.html`: your part. Slides only, as sections.
- `notes.md`: what each speaker says, one heading per slide, in the same order.
- `persona/`: the persona picture (see `persona-illustration-style-guide.md` in mne-2026-shared).
- `recordings/`: the screen recordings. The driver uploads them (see `recording-guide.md` in mne-2026-shared).
- `diagrams/`: data story pictures, SVG or PNG.

Never change these files in another team's repo, and never change this kit.

---

## Rules for presentation.html

1. **Keep the `<head>` exactly as it is.** It loads `kit.css` and `kit.js` from this kit.
2. **No styles, no scripts.** No `<style>`, no `style="…"`, no `<script>`, no new fonts or colours. The kit removes them anyway, and the check lists them as problems. If the team wants a different look, say it's Sean's kit and suggest a message in the team's Slack channel.
3. **Every slide is one `<section data-type="…">`** inside `<main id="deck">`. Use only the types below.
4. **Only these classes:** `cg` (Crnogorski), `en` (English), `accent` (one or two red words, never a sentence), `kicker`, `then`, `now`.
5. **Two languages on every slide.** Crnogorski first, in `class="cg"`. English under it, in `class="en"`. Latin script, sj and zj (never ś or ź).
6. **Short on screen, full in the notes.** A slide carries one idea in one line. What the speaker says goes in `notes.md`.
7. **Pictures and videos live in the repo.** Link them by their path: `persona/…`, `recordings/…`, `diagrams/…`. Never link a file on the internet.

### Slide types

Copy these. Change only the words and the file names.

**divider**: opens your part.
```html
<section data-type="divider">
  <h2>Team Move Home</h2>
  <p class="en">Moving back home</p>
</section>
```

**question**: one of Downe's 15 principles. The kit shows Downe's wording first, then your question on the next click. Set the number; don't type Downe's wording.
```html
<section data-type="question" data-principle="8">
  <p class="cg">Šta ako bi tri odlaska u tri kancelarije postala jedan?</p>
  <p class="en">What if three visits to three offices became one?</p>
</section>
```

**own-question**: a "What if" question with no principle number.
```html
<section data-type="own-question">
  <p class="cg">Šta ako bi država prva pružila ruku?</p>
  <p class="en">What if the government extended a hand first?</p>
</section>
```

**persona**: the persona picture, name and one line.
```html
<section data-type="persona">
  <img src="persona/zoran-persona_v1-0.svg" alt="">
  <h2>Zoran</h2>
  <p class="cg">Vraća se kući nakon 20 godina u Švajcarskoj.</p>
  <p class="en">Coming home after 20 years in Switzerland.</p>
</section>
```

**video**: one screen recording, full screen, with a one-line caption. It plays by itself, without sound. R replays it.
```html
<section data-type="video">
  <video src="recordings/ID-1-confirm-address.mov"></video>
  <p class="cg">Zoran potvrđuje adresu. Ne kuca je.</p>
  <p class="en">Zoran confirms his address. He doesn't type it.</p>
</section>
```

**statement**: one big line, centred.
```html
<section data-type="statement">
  <p class="cg">Upravo ste vidjeli: roditelj samo potvrđuje.</p>
  <p class="en">You just saw: the parent only confirms.</p>
</section>
```

**then-now**: the split screen, then on the left and now on the right. Use it only for then and now.
```html
<section data-type="then-now">
  <div class="then">
    <p class="cg">Tri šaltera, tri reda, tri dana.</p>
    <p class="en">Three counters, three queues, three days.</p>
  </div>
  <div class="now">
    <p class="cg">Jedna usluga, na telefonu.</p>
    <p class="en">One service, on a phone.</p>
  </div>
</section>
```

**points**: a heading and up to five points. More than five: make two slides.
```html
<section data-type="points">
  <h2>Šta slijedi</h2>
  <p class="en">What's next</p>
  <ol>
    <li><span class="cg">Prva preporuka.</span> <span class="en">First recommendation.</span></li>
  </ol>
</section>
```

**diagram**: one picture, full frame, with a heading.
```html
<section data-type="diagram">
  <img src="diagrams/move-home.svg" alt="">
  <h2>Evo šta to omogućava</h2>
  <p class="en">Here's what makes that possible</p>
</section>
```

Also in the kit: `title`, `walk-in`, `all15` and `end`. They are for the opening and the closing; your starter file has them where they're needed.

---

## Rules for notes.md

- **One heading per slide, in order, numbered:** `## 1 · Team Move Home`, `## 2 · Principle 8`… Add or remove a slide, and add or remove its heading in the same turn. Renumber after it.
- **Under each heading: the words the speaker says,** in Crnogorski, as they will say them. Put who speaks first if two people share the part: `Nina: …`.
- **Mark the clicks.** On a question slide, write `[klik]` where the speaker clicks from Downe's wording to the question.
- **Time:** about 130 words a minute. A whole part is 650 to 900 words of notes, no more.
- Replace every placeholder in square brackets. The check lists the ones left.

---

## Steps for Claude

1. **Read** this file, `CLAUDE.md` in mne-2026-shared, the team's `presentation.html` and `notes.md`, and the newest handoff.
2. **Get the script.** Ask the team for their current script or story sheets, if you don't have them. Their script is the source; don't invent content. Facts about laws and registers come from the team's evidence, never from you.
3. **Read back the plan before you edit:** one line per slide, with its type and what it says. Wait for the team to confirm.
4. **Edit both files in the same turn:** `presentation.html` and `notes.md`. Change only what the team asked for. Keep everything else as it is.
5. **Check and preview.** Get the kit and run the check:
   ```
   git clone --depth 1 https://github.com/ga-servicedesign/mne-2026-deck-kit /tmp/kit
   python3 /tmp/kit/tools/build.py preview . /tmp/preview.html
   ```
   Fix every problem it lists, or tell the team why one can stay (a recording not uploaded yet, for example).
6. **Show the preview** as an artifact, so the team can click through it. Press P in it for presenter view with the notes. Videos don't play in the preview; they play in the viewer and in the final deck.
7. **When the team approves, commit** `presentation.html` and `notes.md` to main. Never commit `preview.html`. Tell the driver the file names and that they're on main.
8. **List what changed,** slide by slide, by number.

### Recordings

The driver uploads recordings to `recordings/` on GitHub (see `recording-guide.md`). After an upload, set each video slide's `src` to the exact file name in `recordings/`. Check the names match, letter for letter.

### Persona

When the team says "Draw our persona", follow `persona-illustration-style-guide.md` in mne-2026-shared. Then put the file name in the persona slide.

---

## For the team: see your part with your videos

1. Open your repo on GitHub. Choose **Code → Download ZIP**, then open the ZIP.
2. Go to **https://ga-servicedesign.github.io/mne-2026-deck-kit/** and click **Choose repo folder**.
3. Pick the folder. Your part opens in a new tab with your videos and notes.

Keys: → next · ← back · **P** presenter view with notes and a timer · **F** full screen · **S** speaker names · **R** replay the video. Open the same part in two windows and they move together: one full screen on the projector, one in presenter view on the laptop.

---

v1.0 · 5:41 PM CET, Wednesday, December 09, 2026 · First version, with kit v1.0
