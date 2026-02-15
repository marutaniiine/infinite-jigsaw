import type { Difficulty } from './puzzleEngine';


export interface BestRecord {
  time: number; // seconds
  date: number;
}

export type RecordsMap = Partial<Record<Difficulty, BestRecord>>;

const KEY = 'infinite-jigsaw-records';

export function loadRecords(): RecordsMap {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveRecord(difficulty: Difficulty, time: number): boolean {
  const records = loadRecords();
  const existing = records[difficulty];
  if (!existing || time < existing.time) {
    records[difficulty] = { time, date: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(records));
    return true; // new record
  }
  return false;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
