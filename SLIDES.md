# SLIDES.md: building your part of the December 11 presentation

Read this every time a team asks you to work on its slides. It is for Claude and for the team.

The December 11 presentation is one deck in seven parts. Each part lives in its own repo and its own team builds it. Sean joins the parts on Thursday evening. Every part looks the same because the look comes from this kit, not from the part.

| Part | Repo | Speakers |
| --- | --- | --- |
| Opening | mne-2026-opening | Sean |
| Team Move Home | mne-2026-move-home | Nina |
| Team Register Rental | mne-2026-register-rental | Aleksandra · Milica |
| Team Welcome Baby | mne-2026-welcome-baby | Ivana · Maja |
| Data story | mne-2026-data | Radovan · Tamara |
| Closing | mne-2026-closing | Saida · Danijela |
| Thank you and outro | mne-2026-opening (finale.html) | Alexandra · Milena |

Each part runs 5 to 7 minutes.

## Thursday, December 10

| When | What |
| --- | --- |
| 08:00–12:00 | Teams build their parts from the story sheets. Drivers upload the recordings. |
| **12:00 · first freeze** (moved from 11:00) | Stop changing `presentation.html` and `notes.md`. Sean joins the parts into one deck and the class rehearses it. |
| After the rehearsal, until 16:00 (extended from 15:00) | Fix what the rehearsal showed. Only those fixes. |
| **16:00 · final freeze** (extended from 15:00) | Last changes are in. Sean joins the final deck. After 16:00, any change goes through Sean. |

Claude: if a team asks for a change after a freeze, say the time and suggest a message to Sean in the team's Slack channel. Between 12:00 and the end of the rehearsal, make no changes.

---

## The one line

The driver types:

```
Build our slides.
```

(or "Napravi naše slajdove."). Then you, Claude, follow "Building from your Service Story Sheets" below.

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

**photo**: one photo, full bleed, with a heading and a line over a dark fade at the bottom.
```html
<section data-type="photo">
  <img src="pictures/team.jpg" alt="">
  <h2>Team Move Home</h2>
  <p class="en">Nina · Saida · Danijela</p>
</section>
```

How it looks: every question slide starts on warm paper, with the principle and the Good Services cover, then turns black as the "What if…?" comes in. Own questions are black. Nothing to add in your file: the kit does it.

Also in the kit: `title`, `walk-in`, `timeline`, `principles`, `all15` and `end`. They are for the opening and the closing. A `walk-in` with `<h1><span class="cg">Dobrodošli</span><span class="en">Welcome</span></h1>` fades between the two words.

---

## Rules for notes.md

- **One heading per slide, in order, numbered:** `## 1 · Team Move Home`, `## 2 · Principle 8`… Add or remove a slide, and add or remove its heading in the same turn. Renumber after it.
- **Under each heading: the words the speaker says,** in Crnogorski, as they will say them. Put who speaks first if two people share the part: `Nina: …`.
- **Mark the clicks.** On Friday each speaker clicks their own slides at the presenting laptop, reading the notes in presenter view. Write `[klik]` where the speaker moves on: on a question slide, from Downe's wording to the question; on every slide, at the end.
- **Time:** about 130 words a minute. A whole part is 650 to 900 words of notes, no more.
- Replace every placeholder in square brackets. The check lists the ones left.

---

## Building from your Service Story Sheets

Every team wrote its part on the Service Story Sheets: one frame per slide, in run-of-show order. Claude builds the slides from those sheets, one page of the sheets at a time. Claude asks which way the team wants to start:

- **Photos in `sheets/` (Thursday's way).** Each team rewrites its notes on fresh sheets, one sheet per slide, and uploads a photo of each to `sheets/` in the repo, named by slide number (`01.jpg`, `02.jpg`…). Each sheet has: NA EKRANU (the one sentence for the slide, or the recording's file name), GOVORIM (what the speaker says, word for word) and GOVORI (who speaks). Read them from `sheets/`, in order.
- **Photos in the chat.** The driver photographs each page of the story sheets and attaches them.
- **Interview.** Claude asks the questions on the sheet, frame by frame, and the team answers.

### What Claude takes from each frame

| On the sheet | Goes to |
| --- | --- |
| The underlined sentence | The slide, in Crnogorski (`class="cg"`). Claude writes the English line under it. |
| Everything else the speaker wrote | `notes.md`, under that slide's heading, word for word |
| Govori · Speaker | The start of the notes: `Nina: …` |
| Na ekranu · On screen | Which recording plays on that video slide |
| Dokaz · Evidence | The notes, on its own line: `Dokaz: …` |
| Pitanje · Question (printed) | The question slide stays as printed. The speaker's "Danas…" goes to the notes. |
| Persona: name and the underlined line | The persona slide: name in `<h2>`, the line in `cg` |
| Prelaz · Handover | The notes of your last slide |

The "Read it aloud" box is not a slide. Its timings tell Claude whether the notes are too long.

### Frames and slides

| Part | Slide 1 | Then |
| --- | --- | --- |
| Team Move Home, Team Register Rental, Team Welcome Baby | The divider (no frame) | Frame 01 is slide 2, frame 02 is slide 3, and so on, one frame per slide |
| Data story | The divider (no frame) | Frame 01 is slide 2. Frames 02, 03 and 04 each make two slides: the "You just saw" line, then that team's diagram. Frames 05 to 09 are slides 9 to 13. |
| Closing | The divider (no frame) | Frame 01 is slide 2, frame 02 slide 3, frame 03 slide 4 (each "We can now" is one point; each "You saw it when" goes to the notes). Frames 04 to 08 are the five recommendation slides. Frame 09 is the last three slides: all 15, the question, "Let's start with one". |

A frame marked "only if you can show it" with nothing written: delete that slide and its notes heading, and say so.

### Steps for Claude

1. **Read** this file, `CLAUDE.md` in mne-2026-shared, the team's `presentation.html` and `notes.md`, and the newest handoff.
2. **Ask: photos or interview?** For photos, ask for every page. For an interview, ask one frame at a time, using the frame's own prompt ("Danas ko mora šta", "Ime je ko…").
3. **Work one page of the sheets at a time** (three or four frames). For each frame, read back in a few lines: the slide line, the speaker, the recording, and the start of the notes. Handwriting is hard to read: mark every word you're not sure of with [?] and ask. Wait for the team to confirm or correct.
4. **Build those slides.** Edit `presentation.html` and `notes.md` in the same turn. Keep the team's words. Don't add content. Facts about laws and registers come only from the team's sheets and evidence.
5. **Check and preview** after each page:
   ```
   git clone --depth 1 https://github.com/ga-servicedesign/mne-2026-deck-kit /tmp/kit
   python3 /tmp/kit/tools/build.py preview . /tmp/preview.html
   ```
   Fix what it lists, or tell the team why a problem can stay for now (a recording not uploaded yet). Show the preview as an artifact; press P in it for presenter view with the notes. Videos don't play in the preview.
6. **When the team approves a page, commit** `presentation.html` and `notes.md` to main. Never commit `preview.html`. Tell the driver the file names and that they're on main. Then go on to the next page.
7. **At the end:** count the words in the notes. About 130 words is one minute; the whole part should be 5 to 7 minutes. If it runs long, say which slides to cut words from. Words first, never the citizen.

### Changing the slides later

Same rules: say what you'll change, change only that, check, preview, commit. List what changed, slide by slide, by number.

### Recordings

The driver uploads recordings to `recordings/` on GitHub (see `recording-guide.md`). Names follow one pattern: the service prefix, a number, then a few lowercase words with hyphens, no spaces: `ID-1-confirm-address.mov`. The check lists any file with another name. If a name is wrong, ask the driver to upload it again under the right name and delete the old one on GitHub. Then set each video slide's `src` to the exact file name, letter for letter.

### Diagrams (data story)

When the data story speakers say "Draw our diagram", they attach a photo of their sketch. For each sketch:

1. **Read it back:** the registers, who keeps each one, the arrows and where they go, and every label. Mark anything you can't read with [?] and ask. Facts come from the sketch and the team's Register Sheet only, never from you.
2. **One idea per diagram.** The room is not technical. Show one relationship clearly: a register, the GSB, the service, the screen. Leave the full detail to the data flow template.
3. **Draw an SVG for the slide:** `viewBox="0 0 1720 760"`, white background, black lines 4px wide, Inter, labels at least 32px. Crnogorski first, English smaller and grey under it. The GSB is a gold bar (#E0B000), as in `data-flow-style-guide.md`. Routes as in that guide: solid line through the GSB, dashed line for a direct link, dashed red line with an X for "not shared today", grey dots with a ? for "not sure".
4. **Show it as an artifact.** Change only what the team asks for.
5. **When the team approves,** commit it to `diagrams/` with the name the slide uses (`diagrams/welcome-baby.svg`), and put it on the diagram slide.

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
v1.1 · 5:57 PM CET, Wednesday, December 09, 2026 · Built from the Service Story Sheets: photos or interview, one page at a time; frame-to-slide map; recording names checked
v1.2 · 6:02 PM CET, Wednesday, December 09, 2026 · Thursday timeline: build 08:00–11:00, first freeze 11:00, final freeze 15:00
v1.3 · 6:18 PM CET, Wednesday, December 09, 2026 · Diagrams from the data story speakers' sketches ("Draw our diagram")
v1.4 · 7:09 PM CET, Wednesday, December 09, 2026 · Speakers click their own slides; [klik] marks every move on; timeline slide type (opening)
v1.5 · 8:42 AM CET, Thursday, December 10, 2026 · Fresh note sheets, one per slide, photographed into sheets/ (NA EKRANU, GOVORIM, GOVORI)
v1.6 · 11:02 AM CET, Thursday, December 10, 2026 · First freeze moved to 12:00; teams build until noon
v1.7 · 12:30 PM CET, Thursday, December 10, 2026 · Kit 1.2.0: question slides paper to black, own questions black, photo and principles slide types, walk-in welcome
v1.8 · 3:05 PM CET, Thursday, December 10, 2026 · Final freeze extended to 16:00; teams fix rehearsal notes until then
