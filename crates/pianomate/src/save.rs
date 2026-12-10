//! What is kept between runs, and reading it back from either file format.

use std::collections::{BTreeMap, BTreeSet, HashMap};

use pianomate_core::drill::CardStats;
use serde::{Deserialize, Serialize};

/// What is kept between runs.
#[derive(Default, Serialize, Deserialize)]
pub struct Save {
    /// Ids of completed lessons.
    pub done: BTreeSet<String>,
    /// How long after a click this player's taps arrive on this device; `None` until calibrated.
    #[serde(default)]
    pub latency_ms: Option<f64>,
    /// Id of the chosen goal; `None` until the first run's goal picker is answered.
    #[serde(default)]
    pub goal: Option<String>,
    /// Days (counted from 1970) on which a lesson was completed, for the streak.
    #[serde(default)]
    pub days: BTreeSet<u64>,
    /// 0 follow the system, 1 light, 2 dark.
    #[serde(default)]
    pub theme: i32,
    /// Letter names inside every notehead.
    #[serde(default)]
    pub names: bool,
    /// Seconds of playing per day.
    #[serde(default)]
    pub practice: BTreeMap<u64, u32>,
    /// The last day each kind of practice was done: "reading", "lesson", "ear".
    #[serde(default)]
    pub activity: BTreeMap<String, u64>,
    /// Note-reading statistics per note (`Card::key`).
    #[serde(default)]
    pub cards: HashMap<String, CardStats>,
    #[serde(default)]
    pub reading_level: usize,
    #[serde(default)]
    pub ear_level: usize,
    /// Ear training answers per level: (right first time, asked).
    #[serde(default)]
    pub ear: BTreeMap<usize, (u32, u32)>,
    /// Play PianoMate's piano sound for notes from a MIDI keyboard (off for keyboards with speakers).
    #[serde(default)]
    pub echo_midi: bool,
    #[serde(default)]
    pub sight_level: usize,
    #[serde(default)]
    pub rhythm_level: usize,
    #[serde(default)]
    pub chord_level: usize,
    /// Generated practice rounds finished, by kind ("sight", "rhythm").
    #[serde(default)]
    pub rounds: BTreeMap<String, u32>,
    /// Best tempo (percent) at which each timed step was passed In time, by "lesson-id:step".
    #[serde(default)]
    pub in_time: BTreeMap<String, i32>,
    /// The practice metronome; 0 means not yet set (80 bpm, 4 beats).
    #[serde(default)]
    pub metronome_bpm: i32,
    #[serde(default)]
    pub metronome_beats: i32,
    /// Show the on-screen keyboard along the bottom (hidden until turned on in Setup).
    #[serde(default)]
    pub show_keyboard: bool,
    /// The lesson (id) and step the learner was last on, to continue from exactly there.
    #[serde(default)]
    pub resume: Option<(String, usize)>,
    /// How much slower than written to play back and play along, in percent (0 = as written).
    #[serde(default)]
    pub slowdown: i32,
}

impl Save {
    /// Playback and play-along speed as a fraction of the written tempo.
    pub fn tempo(&self) -> f32 {
        (100 - self.slowdown.clamp(0, 60)) as f32 / 100.0
    }
}


/// Reads a progress file. Files from the first versions are just the list of finished lessons;
/// an unreadable file starts afresh rather than stopping the app.
pub fn parse(text: &str) -> Save {
    ron::from_str(text).or_else(|_| ron::from_str(text).map(|done| Save { done, ..Default::default() })).unwrap_or_else(|e| {
        eprintln!("ignoring unreadable progress file: {e}");
        Save::default()
    })
}
