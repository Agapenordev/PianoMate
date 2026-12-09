<p align="center">
  <img src="docs/screenshots/banner.png" alt="PianoMate: learn piano from your first key to real pieces">
</p>

<p align="center">
  <a href="https://github.com/Agapenordev/PianoMate/releases/latest"><img src="https://img.shields.io/github/v/release/Agapenordev/PianoMate?style=flat-square&color=f2b24c&label=release" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-1d1d21?style=flat-square" alt="Windows and Linux">
  <img src="https://img.shields.io/badge/Rust%20%2B%20Tauri%20%2B%20Svelte-1d1d21?style=flat-square" alt="Rust, Tauri and Svelte">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1d1d21?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://github.com/Agapenordev/PianoMate/releases/latest"><b>Download for Windows</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/Agapenordev/PianoMate/releases/latest"><b>Download for Linux</b></a>
</p>

<br>

<p align="center">
  <img src="docs/screenshots/lesson.png" width="100%" alt="A lesson: the score on its sheet, finger numbers, the hand-position coach and the keyboard below">
</p>

<p align="center">
  Plug in a MIDI keyboard, or play with your computer keys.<br>
  PianoMate listens to every note and tells you <b>what was right, what was wrong, and what to play next.</b>
</p>

<br>

## A real course, not a song list

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/today.png" alt="Today: your next lesson, your path and today's practice"></td>
    <td width="50%"><img src="docs/screenshots/course.png" alt="Course: every stage, and the lessons of the open stage"></td>
  </tr>
  <tr>
    <td><b>Today</b><br>Your next lesson, where you are on the path, and a short daily plan.</td>
    <td><b>Course</b><br>Stages in the order good method books teach: keys, reading, rhythm, chords, scales.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/explain.png" alt="A new idea, explained with a keyboard diagram"></td>
    <td><img src="docs/screenshots/practice.png" alt="Practice: note reading, ear training, sight-reading and more"></td>
  </tr>
  <tr>
    <td><b>Lessons in small steps</b><br>A new idea, a question, then you play it. Hints fade as you improve.</td>
    <td><b>Practice that never runs out</b><br>Note reading, ear training, sight-reading, rhythm and chords, generated fresh.</td>
  </tr>
</table>

## What makes it different

- **It hears you.** Each note is checked the moment you play it. In time mode adds a count-in, a moving playhead and timing for every note.
- **Real music.** Public-domain pieces from Beethoven, Mozart, Bach and folk songs, arranged step by step.
- **Stars for mastery.** One for finishing, two for playing in time at 80%, three at full tempo.
- **Made for the long run.** A practice streak, a weekly view, and a calm dark theme (or a light one).
- **Updates itself.** New lessons arrive from Settings → Updates.

## Install

| | |
|---|---|
| **Windows** | Run `PianoMate_x.y.z_x64-setup.exe` from the [latest release](https://github.com/Agapenordev/PianoMate/releases/latest). |
| **Linux** | Download the `.AppImage`, then `chmod +x PianoMate_*.AppImage` and run it. |

Run **Settings → Calibrate timing** once, so rhythm grading allows for your audio delay.

<details>
<summary><b>Keyboard shortcuts</b></summary>

| Key | Action |
|---|---|
| `A S D F G H J K L ;` | White keys from Middle C (`W E T Y U O P` for black keys) |
| `Enter` / `←` | Continue / previous step |
| `Space` | Listen to the passage, or replay the interval |
| `1`–`9` | Answer a question |
| `Ctrl+R` | Retry |
| `Esc` | Leave a lesson or drill |

</details>

<details>
<summary><b>Build from source</b></summary>

Needs Rust, Node 22 and, on Linux, the ALSA and WebKitGTK 4.1 headers.

```sh
git clone https://github.com/Agapenordev/PianoMate && cd PianoMate
curl -L -o assets/piano.sf2 https://github.com/mrbumpy409/GeneralUser-GS/raw/main/GeneralUser-GS.sf2
cargo install tauri-cli                      # once
(cd app && npm ci)
(cd crates/pianomate && cargo tauri dev)     # the app, with live reload
cargo test                                   # lessons and logic
(cd app && npx playwright test)              # screens, in both themes
```

</details>

## Contributing

Lessons, code and play-testing with a real keyboard are all welcome.
Start with [CONTRIBUTING.md](CONTRIBUTING.md); [ARCHITECTURE.md](ARCHITECTURE.md) explains how the app works and [ROADMAP.md](ROADMAP.md) what comes next.

## Credits

Music fonts: [Bravura](https://github.com/steinbergmedia/bravura). Interface fonts: [Figtree](https://github.com/erikdkennedy/figtree) and [Instrument Serif](https://github.com/Instrument/instrument-serif) (SIL Open Font License). Sound: [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS). Paintings: public domain, see [credits](content/images/CREDITS.md).
All lesson text, exercises and arrangements are original to PianoMate. The code and lessons are under the [MIT License](LICENSE).
