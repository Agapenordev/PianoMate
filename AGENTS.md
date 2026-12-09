# Notes for AI coding agents

Instructions for AI assistants (Claude Code, Codex, Cursor and others) working in this repository. Human contributors may find it a useful checklist too. Read [ARCHITECTURE.md](ARCHITECTURE.md) for how the system works, and [CONTRIBUTING.md](CONTRIBUTING.md) for content rules.

## Commands

```sh
cargo test                 # all unit and content tests (pianomate-core); fast
cd crates/pianomate && cargo tauri dev   # the app with live reload; needs assets/piano.sf2 (not in git)
cd app && npx playwright test           # UI tests against Rust-dumped fixtures
grep -rn "shortcut:" crates   # known limits, each with its upgrade condition
```

Linux builds need ALSA and WebKitGTK 4.1 headers (Debian: `libasound2-dev libwebkit2gtk-4.1-dev`; openSUSE: `alsa-devel webkit2gtk3-devel`).

## Where things go

| Change | Location |
|---|---|
| Parsing, grading, lesson flow, drill generation, staff layout | `crates/pianomate-core/src/*`, with a `#[test]` |
| Wiring logic to the UI, audio, MIDI, saving | `crates/pianomate/src/ctl.rs` (`Ctl`), `main.rs` (Tauri) or `audio.rs` |
| Screens and visuals | `app/src/**/*.svelte` (Svelte 5). New data goes on `View` in `view.rs` and `app/src/ipc.ts`; commands on `Cmd` |
| Lessons | `content/lessons/<id>.ron`, placed in `content/curriculum.ron` (a stage's `lessons`, and each goal's `stages` for a new stage) |

## Rules

- **Run `cargo test` after every change.** Content files are validated by tests, so a lesson edit can fail them. Fix the cause; never weaken a test to make it pass.
- **Bars must be full.** Count the beats in every bar of every Play step. `every_shipped_passage_fills_whole_bars` will catch mistakes.
- **Every visible Play step needs `tips`.** Give two concrete, specific tips.
- **Only original or public-domain content.** Never reproduce text, exercises or page layouts from copyrighted method books, even when a user supplies one as reference. Teach the same concept in new words with new examples.
- **The audio thread is real-time.** In `audio.rs` render code: no allocation, no locks, no I/O. Send work through `Msg` on the `rtrb` queue.
- **Use one clock.** Timestamp key events with `audio::now_ms()`.
- **Keep saves backward-compatible.** New `Save` fields need `#[serde(default)]`, and a zero or empty value must mean "not set". Derived `Default` ignores `serde(default = …)`.
- **Theme colours only.** Use the CSS variables in `app/src/theme.css`; never hard-code colours. Check light and dark.
- **Releases.** Push a tag `vX.Y.Z` (bump `version` in Cargo.toml first): CI builds and signs the Windows installer and Linux AppImage, and installed apps offer the update in Settings.
- **Ids starting `practice-`** are generated drill lessons. They never count toward progress or the resume point.
- **Small diffs.**
  - Reuse existing helpers and widgets: `Btn`, `Chip`, `Card`, `KeyDiagram`, `Session` methods.
  - Don't add dependencies for a few lines of code.
  - Mark deliberate limits with `// shortcut: <limit>, <when to upgrade>`.
- **Don't commit** `assets/*.sf2`, `target/`, PDFs, or anything under `assets/book/`.

## Verifying UI changes

Run `npx playwright test` in `app/` (screenshots in both themes; refresh with `--update-snapshots` after a deliberate change and look at them). Then check the real window with `cargo tauri dev`. If you can take screenshots of a window, include them in the pull request. If you can't run the app, say so; don't claim the change is visually verified.

## Before you finish

- [ ] `cargo test` passes and `cargo build` has no warnings
- [ ] Docs updated if behaviour or structure changed: README features, ARCHITECTURE, ROADMAP (move finished items to Done)
- [ ] Your summary says what was verified and what wasn't
