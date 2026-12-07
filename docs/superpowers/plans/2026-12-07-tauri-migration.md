# Tauri Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Slint UI with a Tauri 2 + Svelte web UI at feature and visual parity, keeping `pianomate-core`, audio, MIDI and grading in Rust.

**Architecture:** One controller thread owns `Ctl` and receives every input (UI commands, MIDI keys, timers) as an `Event` on an mpsc channel, exactly like Slint's single UI thread today. After each event `Ctl`'s `View` (a serde struct mirroring today's `App` properties) is serialized; if it changed it is emitted to the webview as `view`. The playhead goes as a small `live` event so 60 Hz updates never resend the whole view. The Svelte app renders `View` and sends `Cmd`s back through one Tauri command, `act`.

**Tech Stack:** Tauri 2, Svelte 5 + TypeScript + Vite, Playwright (with `@tauri-apps/api/mocks`), existing cpal / midir / rustysynth / rtrb / serde / ron.

**Spec:** Decided in conversation on 2026-12-07: move to Tauri for design range, web notation engravers and headless testing; keep the Rust core; keep the dark-stage design (graphite, amber "now" accent, Figtree + Instrument Serif, score on an ivory sheet, key-strip progress). Notation engine change (Verovio) is **out of scope**; it gets its own plan once parity ships.

## Global Constraints

- Parity: every screen, control, shortcut and save field of v0.1 keeps working (see README "Controls" table).
- All rules in `AGENTS.md` still apply: `cargo test` after every change, saves backward-compatible (`#[serde(default)]`), real-time audio thread untouched, one clock `audio::now_ms()`.
- Design tokens are copied verbatim from `crates/pianomate/ui/theme.slint` into CSS variables; no new colours, no hard-coded colours in components.
- Fonts: Bravura (music), Figtree 400/500/600 (UI), Instrument Serif 400 (titles only), from `crates/pianomate/ui/fonts/`, OFL texts kept.
- No new Rust dependencies beyond `tauri`, `tauri-build`, `serde_json`. Frontend dependencies: `svelte`, `vite`, `@sveltejs/vite-plugin-svelte`, `typescript`, `@tauri-apps/api`, `@playwright/test`. Nothing else.
- Linux build prerequisites: `webkit2gtk3-devel libsoup-devel` (openSUSE; provides webkit2gtk-4.1 and libsoup-3.0) / `libwebkit2gtk-4.1-dev libsoup-3.0-dev` (Debian/Ubuntu), plus ALSA headers as today.
- Work on branch `tauri`; the Slint UI is deleted only in Task 7.

## Review Focus

1. **A chord from MIDI** (three keys within 1–2 ms) must grade as one chord, in arrival order with MIDI timestamps, not UI-receive time. Pinned in Task 2.
2. **An old `progress.ron`** (including the bare-list format from the first versions) must still load. Pinned in Task 2.
3. **No SoundFont or no audio device**: the app must still open, silent, with the reason shown in Setup → Sound, instead of exiting. Pinned in Task 1.
4. **Window loses focus while a computer key is held**: the note must be released, not stuck down. Pinned in Task 3.
5. **Leaving a lesson during Listen or a timed run**: no stale playback note or playhead may change the view afterwards. Pinned in Task 2.

---

## File Structure

```
crates/pianomate/
  Cargo.toml            slint → tauri; build.rs uses tauri-build
  build.rs              tauri_build::build()
  tauri.conf.json       window 1280×900 min 900×700, frontendDist ../../app/dist, devUrl http://localhost:5173, assetProtocol scope content/images/**
  capabilities/default.json   core:default + event listen + act command
  src/main.rs           Tauri setup only: load content/save, spawn controller, MIDI hot-plug thread, `act` command
  src/audio.rs          Audio is Send + Sync; stream lives on its own thread; Audio::silent()
  src/ctl.rs            Ctl (moved from main.rs) writing self.view; Event, Cmd, after()
  src/view.rs           View, Live and every row struct (KeyState, StageCard, …) with serde
  src/save.rs           Save (moved from main.rs, unchanged fields)
app/
  package.json, vite.config.ts, tsconfig.json, playwright.config.ts, index.html
  src/main.ts, src/App.svelte          screen switch, global keys
  src/ipc.ts            view/live stores, act(), image url helper
  src/theme.css         tokens as CSS vars for [data-theme=dark|light]
  src/fonts/            copied from crates/pianomate/ui/fonts
  src/widgets/*.svelte  Btn, Chip, Card, Toggle, KeyProgress, ProgressBar, PageTitle, SectionHead, Back, Picture, Art
  src/shell/*.svelte    Sidebar, Today, Road, StagePage, Practice, Library, Setup, Onboarding
  src/lesson/*.svelte   LessonView, HandPanel, ChoiceBtn, Complete, Calibrate
  src/music/*.svelte    Staff, KeyDiagram, Keyboard, figures (Hands, Posture, NoteValues, Dynamics, Pulse, ListenArt)
  src/drill/*.svelte    NoteDrill, EarDrill, Results
  tests/fixtures/*.json views dumped from Rust (Task 2)
  tests/*.spec.ts       Playwright
```

---

### Task 1: Audio that can live on any thread

**Files:**
- Modify: `crates/pianomate/src/audio.rs`
- Test: same file, `#[cfg(test)] mod tests`

**Interfaces:**
- Produces: `Audio::start(sf_path: &str) -> Result<Audio, Box<dyn Error>>` (unchanged signature, now `Send + Sync`); `Audio::silent(reason: &str) -> Audio` whose `info` is `reason`, `sender()` drops messages, `click_start()` stays `None`.

- [ ] **Step 1: Write failing tests**

```rust
#[test]
fn audio_is_send_and_sync() {
    fn check<T: Send + Sync>() {}
    check::<Audio>();
}
#[test]
fn silent_audio_reports_reason_and_ignores_messages() {
    let a = Audio::silent("No SoundFont at assets/piano.sf2");
    assert_eq!(a.info, "No SoundFont at assets/piano.sf2");
    a.sender()(Msg::Midi([0x90, 60, 100]));
    a.click(80.0, 4);
    assert_eq!(a.click_start(), None);
}
```

- [ ] **Step 2: Run `cargo test -p pianomate audio` — expect compile failure (`cpal::Stream` is not Send, `silent` missing).**
- [ ] **Step 3: Implement.** Build the stream inside a spawned thread that sends `(info, Producer)` back over a `std::sync::mpsc` channel and then parks forever holding the stream; `Audio` drops its `_stream` field. `silent` makes a producer whose consumer is dropped (`rtrb::RingBuffer::new(1)`).
- [ ] **Step 4: Run `cargo test -p pianomate audio` — PASS.**
- [ ] **Step 5: Commit** `git commit -am "audio: Send + Sync, silent fallback"`

### Task 2: Ctl writes a View; controller thread; headless tests

**Files:**
- Create: `crates/pianomate/src/view.rs`, `crates/pianomate/src/ctl.rs`, `crates/pianomate/src/save.rs`
- Modify: `crates/pianomate/src/main.rs` (keep only startup; temporarily `fn main` may just load content and exit until Task 3 wires Tauri)
- Test: `crates/pianomate/src/ctl.rs` `#[cfg(test)] mod tests`

**Interfaces:**
- Produces:
  - `view::View`: `#[derive(Serialize, Clone, Default, PartialEq)] #[serde(rename_all = "camelCase")]`, one field per `in property` of `App` in `app.slint` today, same names in snake_case, except: `image` fields become `String` absolute file paths (empty = none); `entered` and `playhead` are dropped; adds `theme: i32`. Row structs (`KeyState, GoalCard, StageCard, Card, BookCard, NextUp, PlanItem, DayBar, Stat, Choice, DrillState, StaffItem, DiagramKey, DiagramArc`) keep their Slint field lists.
  - `view::Live { playhead: f32 }` (Serialize, camelCase).
  - `ctl::Cmd`: `#[derive(Deserialize)] #[serde(tag = "type", rename_all = "camelCase")]` with one variant per App callback: `Note{note:u8,down:bool}`, `Typed{text:String,down:bool}`, `Navigate{page:i32}`, `PickGoal{index:usize}`, `ChangeGoal`, `OpenStage{index}`, `OpenPartStage{index}`, `OpenLesson{index}`, `PlanItem{kind:i32}`, `Calibrate`, `SetTheme{mode:i32}`, `ToggleNames`, `ToggleEcho`, `TogglePiano`, `PickReadingLevel{index}`, `PickEarLevel{index}`, `PickSightLevel{index}`, `PickRhythmLevel{index}`, `PickChordLevel{index}`, `StartReading`, `StartEar`, `StartSight`, `StartRhythmReading`, `StartChords`, `MetronomeToggle`, `MetronomeBpmBy{delta:i32}`, `MetronomeBeatsSet{beats:i32}`, `Replay`, `Listen`, `Previous`, `Retry`, `SetMode{mode:i32}`, `SetTempo{percent:i32}`, `Home`, `Next`, `Choose{index:usize}`.
  - `ctl::Event`: `Cmd(Cmd)`, `Key{note:u8, down:bool, at:f64}` (MIDI, already timestamped), `Later(Box<dyn FnOnce(&mut Ctl) + Send>)`, `Devices{names:Vec<String>}`.
  - `Ctl::new(lessons: Vec<Lesson>, curriculum: Curriculum, save: Save, save_path: PathBuf, audio: Audio, events: Sender<Event>) -> Ctl`
  - `Ctl::handle(&mut self, e: Event)`; `Ctl::running(&self) -> bool` (a timed run is active); `Ctl::tick(&mut self)` (as today); `Ctl::view(&self) -> &View`; `Ctl::live(&self) -> Live`.
  - `Ctl::after(&self, ms: u64, f: impl FnOnce(&mut Ctl) + Send + 'static)`: spawns a sleeper thread that sends `Event::Later`.
- Approach: move code from `main.rs` into `ctl.rs`; every `app.set_x(v)` becomes `self.view.x = v`; every `Timer::single_shot(d, closure)` becomes `self.after(ms, |ctl| …)`; `show`/`update` take `&mut self`. `Typed` keeps today's logic (qwerty → `Note`, digits → `choose`, space → `replay`). `Note` sends `Msg::Midi` then calls `played(note, down, now_ms())`. Image paths: absolute `content/images/<name>` via `fs::canonicalize`. Listen playback keeps its generation check.

- [ ] **Step 1: Write failing tests** (a helper `fn test_ctl(save: Save) -> Ctl` loads `../../content`, uses `Audio::silent("test")` and a throwaway channel)

```rust
#[test] fn first_launch_shows_goal_picker() { let c = test_ctl(Save::default()); assert_eq!(c.view().screen, 4); assert_eq!(c.view().goals.len(), 4); }
#[test] fn picking_a_goal_shows_today_with_next_lesson() { let mut c = test_ctl(Save::default()); c.handle(Event::Cmd(Cmd::PickGoal{index:0})); assert_eq!(c.view().screen, 0); assert_eq!(c.view().next_up.title, "Your Hands and the Keyboard"); }
#[test] fn next_opens_the_lesson() { /* pick goal 0, Cmd::Next */ assert_eq!(c.view().screen, 1); assert_eq!(c.view().step, 0); }
#[test] fn midi_chord_grades_as_one_moment() { /* open a lesson whose current Play step is a chord (f04-thirds-rests-c-chord C chord step via Session::jump); send Event::Key for C4,E4,G4 at 1000.0,1000.5,1001.0 */ assert_eq!(c.view().marks[0], 1); assert!(c.view().feedback_good); }
#[test] fn old_bare_list_progress_file_loads() { assert_eq!(save::parse(r#"["f01a-hands-and-keys"]"#).done.len(), 1); }
#[test] fn leaving_during_listen_drops_stale_ticks() { /* open a Play step, Cmd::Listen, remember the generation's Later events by draining the channel, Cmd::Home, then handle the drained events */ assert_eq!(c.view().screen, 0); assert!(c.view().keys.iter().all(|k| k.state == 0)); }
#[test] #[ignore] fn dump_fixtures() { /* writes ../../app/tests/fixtures/{onboarding,today,road,stage,practice,library,setup,lesson-explain,lesson-quiz,lesson-play,complete,calibrate,drill-reading,drill-ear}.json with serde_json::to_string_pretty(c.view()) after the matching Cmds */ }
```

(`save::parse(text: &str) -> Save` is the existing two-format loading in `main`, moved into `save.rs`.)

- [ ] **Step 2: Run `cargo test -p pianomate` — expect compile failures.**
- [ ] **Step 3: Implement view.rs, save.rs, ctl.rs as above; remove `slint` and `slint-build` from Cargo.toml and delete `build.rs` contents for now.**
- [ ] **Step 4: Run `cargo test` — all core tests and the six new tests PASS; `cargo build` has no warnings.**
- [ ] **Step 5: Run `cargo test -p pianomate dump_fixtures -- --ignored` — 14 JSON files appear in `app/tests/fixtures/`.**
- [ ] **Step 6: Commit** `git commit -am "Ctl writes a serializable View; controller events; headless tests"`

### Task 3: Tauri shell and frontend skeleton with IPC

**Files:**
- Modify: `crates/pianomate/Cargo.toml` (`tauri = { version = "2", features = ["protocol-asset"] }`, `serde_json`, build-dep `tauri-build = "2"`), `crates/pianomate/build.rs`, `crates/pianomate/src/main.rs`
- Create: `crates/pianomate/tauri.conf.json`, `crates/pianomate/capabilities/default.json`, `app/package.json`, `app/vite.config.ts`, `app/tsconfig.json`, `app/index.html`, `app/src/main.ts`, `app/src/App.svelte`, `app/src/ipc.ts`, `app/src/theme.css`, `app/src/fonts/*`, `app/playwright.config.ts`, `app/tests/harness.ts`, `app/tests/ipc.spec.ts`

**Interfaces:**
- Consumes: Task 2 `Ctl`, `Event`, `Cmd`, `View`, `Live`.
- Produces:
  - Rust: `#[tauri::command] fn act(cmd: Cmd, tx: State<Sender<Event>>)`; controller thread loop: `recv_timeout(16 ms if ctl.running() else 1 s)`, `handle`, `tick` when running, emit `"view"` when `serde_json::to_string(view)` differs from the last sent, emit `"live"` when `live()` differs. MIDI hot-plug: a thread calling `Midi::refresh()` every 2 s and sending `Event::Devices`; MIDI `on_key` sends `Event::Key`. Window title "PianoMate".
  - Frontend `ipc.ts`: `view: Readable<View | null>`, `live: Readable<{playhead:number}>`, `act(cmd: Cmd): void`, `img(path: string): string` (`convertFileSrc`, `''` for empty), TypeScript `View` and `Cmd` types matching Task 2 names in camelCase.
  - `App.svelte`: sets `document.documentElement.dataset.theme` from `view.theme` (0 = follow `prefers-color-scheme`, 1 light, 2 dark); renders by `view.screen` (placeholders for now); global keys exactly as `app.slint` FocusScope: Enter→`next`, Escape→`home`, ←→`previous` on screen 1, Ctrl+R→`retry`, everything else `typed{text,down}` with key repeat ignored; on `window` `blur`, sends `typed{down:false}` for every key still held.
  - `tests/harness.ts`: `open(page, fixture: string)` mocks IPC with `mockIPC`, records sent commands in `window.__sent`, and emits the fixture as `view`.

- [ ] **Step 1: Ask the user to install Linux build deps** (already present on this machine: `pkg-config --modversion webkit2gtk-4.1 libsoup-3.0`), then `cd app && npm create vite@latest . -- --template svelte-ts` equivalent files and `npm i -D @playwright/test @tauri-apps/api && npx playwright install chromium`.
- [ ] **Step 2: Write failing Playwright tests** in `tests/ipc.spec.ts`:

```ts
test('enter sends next', async ({ page }) => { await open(page, 'today'); await page.keyboard.press('Enter'); expect(await sent(page)).toContainEqual({ type: 'next' }); });
test('a plays middle C and releases it', async ({ page }) => { await open(page, 'lesson-play'); await page.keyboard.down('a'); await page.keyboard.up('a'); expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'typed', text: 'a', down: true }, { type: 'typed', text: 'a', down: false }])); });
test('blur releases held keys', async ({ page }) => { await open(page, 'lesson-play'); await page.keyboard.down('s'); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); expect(await sent(page)).toContainEqual({ type: 'typed', text: 's', down: false }); });
test('dark theme follows the view', async ({ page }) => { await open(page, 'today'); expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark'); });
```

- [ ] **Step 3: Run `npx playwright test` — FAIL.**
- [ ] **Step 4: Implement the Rust shell and the frontend skeleton.**
- [ ] **Step 5: Run `npx playwright test` — PASS; `cargo tauri dev` (from `crates/pianomate`) opens a window showing the placeholder for the current screen.**
- [ ] **Step 6: Commit** `git commit -m "Tauri shell, IPC, frontend skeleton"`

### Task 4: Widgets and shell pages

**Files:**
- Create: `app/src/widgets/{Btn,Chip,Card,Toggle,KeyProgress,ProgressBar,PageTitle,SectionHead,Back,Picture,Art,Check}.svelte`, `app/src/shell/{Sidebar,Today,Road,StagePage,Practice,Library,Setup,Onboarding}.svelte`
- Test: `app/tests/shell.spec.ts`

**Interfaces:**
- Consumes: `ipc.ts` (`view`, `act`, `img`).
- Produces: widgets with the same props as their Slint namesakes in `widgets.slint` (`KeyProgress { count, done, current = -1, keyWidth = 0 }`, black keys after white-key indices `i % 7 ∉ {2, 6}` when key width ≥ 12 px). Each page sends the `Cmd` its Slint callback forwarded to in `app.slint`.
- Approach: port each `.slint` component one to one, sizes and spacing in px as in the Slint source, colours only via `var(--…)`.

- [ ] **Step 1: Write failing tests**: one `toHaveScreenshot` per fixture `onboarding, today, road, stage, practice, library, setup` at 1440×960 in dark and light; plus behaviour:

```ts
test('stage row opens its stage', async ({ page }) => { await open(page, 'road'); await page.getByRole('button', { name: 'Reading the Grand Staff' }).click(); expect(await sent(page)).toContainEqual({ type: 'openStage', index: 1 }); });
test('today start sends next', async ({ page }) => { await open(page, 'today'); await page.getByRole('button', { name: 'Start' }).click(); expect(await sent(page)).toContainEqual({ type: 'next' }); });
test('theme chips send setTheme', async ({ page }) => { await open(page, 'setup'); await page.getByRole('button', { name: 'Light' }).click(); expect(await sent(page)).toContainEqual({ type: 'setTheme', mode: 1 }); });
```

- [ ] **Step 2: Run — FAIL (no baselines, no components).**
- [ ] **Step 3: Implement widgets and pages.**
- [ ] **Step 4: Run `npx playwright test --update-snapshots` once; compare each baseline side by side with `docs/screenshots/{today,road,stage,practice,library}.png` and fix differences beyond font antialiasing; rerun `npx playwright test` — PASS.**
- [ ] **Step 5: Commit** `git commit -m "Shell pages in Svelte"`

### Task 5: Lesson screens, staff and figures

**Files:**
- Create: `app/src/music/{Staff,KeyDiagram,Keyboard}.svelte`, `app/src/music/figures/{Hands,Posture,NoteValues,Dynamics,Pulse,ListenArt}.svelte`, `app/src/lesson/{LessonView,HandPanel,ChoiceBtn,Complete,Calibrate}.svelte`
- Test: `app/tests/lesson.spec.ts`

**Interfaces:**
- Consumes: `view` fields `staff, staffSpaces, staffRows, marks, figure, diagramKeys, diagramArcs, …` and `live.playhead`.
- Produces: `Staff { items, spaces, rows, marks, playhead, space }` rendering one `<svg>`: kind 0 `<rect>`, kind 1 `<text font-family="Bravura" font-size={4*space}>` at the item's x/y (SVG text y is already the baseline, so no 2.012 em shift), kind 2 centred `<text>`, kind 3 the brace path from `staff.slint`; mark colours `--sheet-good/bad/now/ink`. Figures reuse the Slint `Path` command strings unchanged as SVG `d`.
- Step fade: `{#key view.step}` with a 300 ms opacity transition, easing `cubic-bezier(0.22, 1, 0.36, 1)` (replaces `entered`).

- [ ] **Step 1: Write failing tests**: screenshots for `lesson-explain, lesson-quiz, lesson-play, complete, calibrate` (dark and light); behaviour:

```ts
test('quiz answer by click and by number', async ({ page }) => { await open(page, 'lesson-quiz'); await page.getByRole('button', { name: /minor|[0-9]/ }).first().click(); await page.keyboard.press('2'); expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'choose', index: 0 }, { type: 'typed', text: '2', down: true }])); });
test('play step shows sheet and hand panel', async ({ page }) => { await open(page, 'lesson-play'); await expect(page.getByText('Hand position')).toBeVisible(); await expect(page.locator('svg text[font-family=Bravura]').first()).toBeVisible(); });
test('playhead follows live', async ({ page }) => { await open(page, 'lesson-play'); await emit(page, 'live', { playhead: 12 }); await expect(page.locator('[data-playhead]')).toBeVisible(); });
```

- [ ] **Step 2: Run — FAIL.** **Step 3: Implement.** **Step 4: Update baselines, compare with `docs/screenshots/{keys,play,grand,light}.png`, rerun — PASS.**
- [ ] **Step 5: Commit** `git commit -m "Lesson screens, staff and figures in Svelte"`

### Task 6: Drills and the on-screen piano

**Files:**
- Create: `app/src/drill/{NoteDrill,EarDrill,Results}.svelte`
- Modify: `app/src/App.svelte` (screens 5, 6; on-screen `Keyboard` 150 px high along the bottom when `view.showPiano`)
- Test: `app/tests/drill.spec.ts`

**Interfaces:**
- Consumes: `view.drill`, `view.keys`, `Keyboard` from Task 5 (`pointerdown`/`pointerup`/`pointerleave` send `note{note,down}`).

- [ ] **Step 1: Write failing tests**: screenshots `drill-reading, drill-ear`; behaviour:

```ts
test('ear replay button', async ({ page }) => { await open(page, 'drill-ear'); await page.getByRole('button', { name: 'Play the interval again' }).click(); expect(await sent(page)).toContainEqual({ type: 'replay' }); });
test('on-screen key press and release', async ({ page }) => { await open(page, 'drill-reading', { showPiano: true }); const k = page.locator('[data-note="60"]'); await k.dispatchEvent('pointerdown'); await k.dispatchEvent('pointerup'); expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'note', note: 60, down: true }, { type: 'note', note: 60, down: false }])); });
```

- [ ] **Step 2: Run — FAIL.** **Step 3: Implement.** **Step 4: Run — PASS.**
- [ ] **Step 5: Manual check with a MIDI keyboard or computer keys in `cargo tauri dev`: finish one lesson In time at 80%, one note-reading round, one ear round, calibration; record results in the PR.**
- [ ] **Step 6: Commit** `git commit -m "Drills and on-screen piano"`

### Task 7: Remove Slint, release, docs

**Files:**
- Delete: `crates/pianomate/ui/` (move `fonts/` to `app/src/fonts/` already done in Task 3)
- Modify: `.github/workflows/release.yml`, `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `ROADMAP.md`, `.gitignore` (`app/node_modules`, `app/dist`, `app/test-results`)

- [ ] **Step 1: Release workflow**: add `actions/setup-node@v4` (node 22), `npm ci && npm run build` in `app/`, Linux deps `libwebkit2gtk-4.1-dev libsoup-3.0-dev libasound2-dev`, build with `cargo tauri build --no-bundle` from `crates/pianomate`, package the same folder layout as today (exe + `content/` + `assets/`). Windows relies on the WebView2 runtime shipped with Windows 10/11; say so in README Download.
- [ ] **Step 2: Docs**: AGENTS commands (`npm run dev`, `cargo tauri dev`, `npx playwright test`), "Where things go" table (screens → `app/src/**`), "Verifying UI changes" now says: run `npx playwright test`, update baselines deliberately; ARCHITECTURE thread table (controller thread replaces UI thread) and the key-press path; README Built with (Tauri, Svelte), Project layout, Getting started.
- [ ] **Step 3: Run `cargo test`, `cargo build` (no warnings), `cd app && npx playwright test` — all PASS; `git grep -i slint` returns nothing except ROADMAP/CHANGELOG history.**
- [ ] **Step 4: Commit** `git commit -am "Remove Slint UI; release and docs for Tauri"`
