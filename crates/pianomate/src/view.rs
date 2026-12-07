//! Everything the screen shows, as plain data the frontend renders. Mirrors the old Slint `App` properties.

use serde::Serialize;

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct KeyState {
    pub note: i32,
    pub black: bool,
    /// White keys: left edge; black keys: centre. In white-key widths.
    pub x: f32,
    /// 0 up, 1 down, 2 down and correct, 3 down and wrong.
    pub state: i32,
    pub hint: bool,
    pub found: bool,
    pub region: bool,
    pub label: String,
    pub kbd: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct GoalCard {
    pub title: String,
    pub tagline: String,
    pub blurb: String,
    pub meta: String,
    pub image: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct StageCard {
    pub number: String,
    pub title: String,
    pub source: String,
    pub blurb: String,
    pub image: String,
    pub part: String,
    pub part_start: bool,
    pub emblem: String,
    pub done: i32,
    pub total: i32,
    /// 0 ahead, 1 current, 2 complete.
    pub state: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Card {
    pub number: String,
    pub title: String,
    pub summary: String,
    pub done: bool,
    pub stars: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct BookCard {
    pub title: String,
    pub byline: String,
    pub blurb: String,
    pub used: String,
    pub image: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct NextUp {
    pub kicker: String,
    pub title: String,
    pub source: String,
    pub action: String,
    pub image: String,
    pub emblem: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct PlanItem {
    pub title: String,
    pub detail: String,
    pub done: bool,
    pub kind: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DayBar {
    pub label: String,
    pub minutes: i32,
    pub today: bool,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Stat {
    pub value: String,
    pub label: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Choice {
    pub text: String,
    /// 0 untouched, 1 correct, 2 wrong.
    pub state: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DrillState {
    pub title: String,
    pub level: String,
    pub count: i32,
    pub total: i32,
    pub correct: i32,
    pub prompt: String,
    pub feedback: String,
    pub feedback_good: bool,
    pub finished: bool,
    pub score: String,
    pub detail: String,
    pub advice: String,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct StaffItem {
    /// 0 rectangle w × h, 1 music glyph, 2 text centred on x, y, 3 brace h tall.
    pub kind: i32,
    pub glyph: String,
    pub x: f32,
    pub y: f32,
    pub w: f32,
    pub h: f32,
    pub size: f32,
    /// Index of the event it belongs to, -1 for the staff itself.
    pub note: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DiagramKey {
    pub x: f32,
    pub black: bool,
    pub label: String,
    pub marked: bool,
    pub note: i32,
    pub found: bool,
    pub middle: bool,
    /// 0 not said, 1 right, 2 left.
    pub hand: i32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DiagramArc {
    pub x1: f32,
    pub x2: f32,
    pub label: String,
    pub row: i32,
}

/// Changes every frame during a timed run, so it travels apart from `View`.
#[derive(Serialize, Clone, Copy, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Live {
    /// Sweeping time marker, in staff spaces; negative = hidden.
    pub playhead: f32,
}

#[derive(Serialize, Clone, Default, PartialEq, Debug)]
#[serde(rename_all = "camelCase")]
pub struct View {
    /// 0 follow the system, 1 light, 2 dark.
    pub theme: i32,
    pub keys: Vec<KeyState>,
    pub show_kbd: bool,
    pub midi_connected: bool,
    pub device: String,
    pub audio_info: String,
    /// 0 shell, 1 lesson, 2 lesson complete, 3 calibration, 4 goal picker, 5 reading, 6 ear.
    pub screen: i32,
    /// Shell page: 0 today, 1 road, 2 library, 3 setup, 4 one stage, 5 practice.
    pub page: i32,
    pub goals: Vec<GoalCard>,
    pub goal: GoalCard,
    pub progress: f32,
    pub progress_text: String,
    pub progress_short: String,
    pub streak: String,
    pub next_up: NextUp,
    pub stats: Vec<Stat>,
    pub plan: Vec<PlanItem>,
    pub week: Vec<DayBar>,
    pub week_total: String,
    pub part_stages: Vec<StageCard>,
    pub road_title: String,
    pub road_line: String,
    pub stages: Vec<StageCard>,
    pub stage: StageCard,
    pub stage_kicker: String,
    pub cards: Vec<Card>,
    pub books: Vec<BookCard>,
    pub calibration: Card,
    pub names: bool,
    pub reading_levels: Vec<String>,
    pub reading_level: i32,
    pub reading_stats: Vec<Stat>,
    pub weak_notes: Vec<Stat>,
    pub ear_levels: Vec<String>,
    pub ear_level: i32,
    pub ear_stats: Vec<Stat>,
    pub reading_art: String,
    pub ear_art: String,
    pub drill: DrillState,
    pub lesson_title: String,
    pub lesson_source: String,
    pub step: i32,
    pub step_count: i32,
    /// 0 Explain, 1 Quiz, 2 Play, 3 PlayRhythm, 4 Find: one per step, for the step bar.
    pub step_kinds: Vec<i32>,
    /// 0 explain, 1 quiz, 2 play, 3 rhythm, 4 find.
    pub kind: i32,
    pub body: String,
    pub staff: Vec<StaffItem>,
    pub figure: String,
    pub diagram_keys: Vec<DiagramKey>,
    pub diagram_arcs: Vec<DiagramArc>,
    pub diagram_whites: f32,
    pub diagram_rows: i32,
    pub hands_lit: Vec<bool>,
    pub staff_spaces: f32,
    pub staff_rows: f32,
    /// Per event on the staff: 0 plain, 1 right, 2 wrong, 3 next to play.
    pub marks: Vec<i32>,
    pub choices: Vec<Choice>,
    pub can_continue: bool,
    pub action: String,
    pub feedback: String,
    pub feedback_good: bool,
    pub has_next: bool,
    pub calibration_taps: i32,
    pub calibration_result: String,
    pub show_piano: bool,
    pub echo_midi: bool,
    pub metronome_on: bool,
    pub metronome_bpm: i32,
    pub metronome_beats: i32,
    pub lesson_stars: i32,
    pub star_hint: String,
    pub chord_levels: Vec<String>,
    pub chord_level: i32,
    pub chord_stats: Vec<Stat>,
    pub chord_art: String,
    pub sight_levels: Vec<String>,
    pub sight_level: i32,
    pub sight_stats: Vec<Stat>,
    pub rhythm_levels: Vec<String>,
    pub rhythm_level: i32,
    pub rhythm_stats: Vec<Stat>,
    pub sight_art: String,
    pub rhythm_art: String,
    pub in_time: bool,
    pub tempo: i32,
    pub side_keys: Vec<DiagramKey>,
    pub side_whites: f32,
    pub side_hands: Vec<String>,
    pub side_facts: Vec<String>,
    pub side_tips: Vec<String>,
}
