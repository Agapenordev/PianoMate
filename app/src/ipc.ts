// The one bridge to Rust: the view comes in as events, commands go out through `act`.
import { invoke, convertFileSrc } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { writable, type Readable } from 'svelte/store';

export interface KeyState { note: number; black: boolean; x: number; state: number; hint: boolean; found: boolean; region: boolean; label: string; kbd: string }
export interface GoalCard { title: string; tagline: string; blurb: string; meta: string; image: string }
export interface StageCard { number: string; title: string; source: string; blurb: string; image: string; part: string; partStart: boolean; emblem: string; done: number; total: number; state: number }
export interface Card { number: string; title: string; summary: string; done: boolean; stars: number }
export interface BookCard { title: string; byline: string; blurb: string; used: string; image: string }
export interface NextUp { kicker: string; title: string; source: string; action: string; image: string; emblem: string }
export interface PlanItem { title: string; detail: string; done: boolean; kind: number }
export interface DayBar { label: string; minutes: number; today: boolean }
export interface Stat { value: string; label: string }
export interface Choice { text: string; state: number }
export interface DrillState { title: string; level: string; count: number; total: number; correct: number; prompt: string; feedback: string; feedbackGood: boolean; finished: boolean; score: string; detail: string; advice: string }
export interface StaffItem { kind: number; glyph: string; x: number; y: number; w: number; h: number; size: number; note: number }
export interface DiagramKey { x: number; black: boolean; label: string; marked: boolean; note: number; found: boolean; middle: boolean; hand: number }
export interface DiagramArc { x1: number; x2: number; label: string; row: number }

export interface View {
  theme: number; keys: KeyState[]; showKbd: boolean; midiConnected: boolean; device: string; audioInfo: string;
  screen: number; page: number; goals: GoalCard[]; goal: GoalCard; progress: number; progressText: string; progressShort: string;
  streak: string; nextUp: NextUp; stats: Stat[]; plan: PlanItem[]; week: DayBar[]; weekTotal: string; partStages: StageCard[];
  roadTitle: string; roadLine: string; stages: StageCard[]; stage: StageCard; stageKicker: string; cards: Card[]; books: BookCard[];
  calibration: Card; names: boolean; readingLevels: string[]; readingLevel: number; readingStats: Stat[]; weakNotes: Stat[];
  earLevels: string[]; earLevel: number; earStats: Stat[]; readingArt: string; earArt: string; drill: DrillState;
  lessonTitle: string; lessonSource: string; step: number; stepCount: number; stepKinds: number[]; kind: number; body: string; staff: StaffItem[];
  figure: string; diagramKeys: DiagramKey[]; diagramArcs: DiagramArc[]; diagramWhites: number; diagramRows: number; handsLit: boolean[];
  staffSpaces: number; staffRows: number; marks: number[]; choices: Choice[]; canContinue: boolean; action: string; feedback: string;
  feedbackGood: boolean; hasNext: boolean; calibrationTaps: number; calibrationResult: string; showPiano: boolean; echoMidi: boolean;
  metronomeOn: boolean; metronomeBpm: number; metronomeBeats: number; lessonStars: number; starHint: string; chordLevels: string[];
  chordLevel: number; chordStats: Stat[]; chordArt: string; sightLevels: string[]; sightLevel: number; sightStats: Stat[];
  rhythmLevels: string[]; rhythmLevel: number; rhythmStats: Stat[]; sightArt: string; rhythmArt: string; inTime: boolean; tempo: number;
  sideKeys: DiagramKey[]; sideWhites: number; sideHands: string[]; sideFacts: string[]; sideTips: string[];
}

export type Cmd =
  | { type: 'note'; note: number; down: boolean } | { type: 'typed'; text: string; down: boolean }
  | { type: 'navigate'; page: number } | { type: 'pickGoal'; index: number } | { type: 'changeGoal' }
  | { type: 'openStage'; index: number } | { type: 'openPartStage'; index: number } | { type: 'openLesson'; index: number }
  | { type: 'planItem'; kind: number } | { type: 'calibrate' } | { type: 'setTheme'; mode: number }
  | { type: 'toggleNames' } | { type: 'toggleEcho' } | { type: 'togglePiano' }
  | { type: 'pickReadingLevel'; index: number } | { type: 'pickEarLevel'; index: number } | { type: 'pickSightLevel'; index: number }
  | { type: 'pickRhythmLevel'; index: number } | { type: 'pickChordLevel'; index: number }
  | { type: 'startReading' } | { type: 'startEar' } | { type: 'startSight' } | { type: 'startRhythmReading' } | { type: 'startChords' }
  | { type: 'metronomeToggle' } | { type: 'metronomeBpmBy'; delta: number } | { type: 'metronomeBeatsSet'; beats: number }
  | { type: 'replay' } | { type: 'listen' } | { type: 'previous' } | { type: 'retry' }
  | { type: 'setMode'; mode: number } | { type: 'setTempo'; percent: number }
  | { type: 'home' } | { type: 'next' } | { type: 'choose'; index: number };

const viewStore = writable<View | null>(null);
const liveStore = writable({ playhead: -1 });
export const view: Readable<View | null> = viewStore;
export const live: Readable<{ playhead: number }> = liveStore;

export function act(cmd: Cmd): void {
  invoke('act', { cmd }).catch((e) => console.error('act failed', cmd, e));
}

/** A picture's URL from the absolute path Rust gives (empty: none). */
export function img(path: string): string {
  if (!path) return '';
  // Playwright: fixture paths are relative to the repository, served by the dev server.
  return (window as any).__TEST_VIEW ? `/${path}` : convertFileSrc(path);
}

export async function connect() {
  await listen<View>('view', (e) => viewStore.set(e.payload));
  await listen<{ playhead: number }>('live', (e) => liveStore.set(e.payload));
  // The first view may have been sent before this page was listening.
  const now = await invoke<string | null>('ready');
  if (now) viewStore.update((v) => v ?? JSON.parse(now));
}
