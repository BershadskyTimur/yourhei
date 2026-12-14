import type { ProgramDetail } from './program-detail';

// Two things the College Scorecard programmes need (pilot of 14.12.2026).
//
// 1. The Scorecard publishes ONE yearly tuition per institution: the undergraduate one. The loader copied it to every programme, also to
//    master's and doctoral ones, so Yale showed $67,250 a year for a master's degree. That is not what the source says, so the price of
//    a graduate programme from the Scorecard is dropped (the page then says the price is unknown instead of repeating a wrong one).
// 2. A Scorecard programme has only a name, a level and a language: no duration, intake, deadline or requirements. Forty cards that differ
//    only in the name (each with the same price and the same button) are the same text forty times; they are shown as one plain list.

/** Levels the Scorecard tuition really describes. */
const UNDERGRADUATE = ['bachelor', 'college'];

/** The programmes with the price of a graduate Scorecard programme taken away (other sources are left as they are). */
export function withoutBorrowedGraduatePrice<T extends Pick<ProgramDetail, 'source' | 'level' | 'tuition'>>(programs: readonly T[]): T[] {
  return programs.map((p) => (p.source === 'scorecard' && !UNDERGRADUATE.includes(p.level) && p.tuition.length > 0 ? { ...p, tuition: [] } : p));
}

type PlainFacts = Pick<ProgramDetail, 'byInstitution' | 'durationYears' | 'intakes' | 'deadlines' | 'minScores' | 'documents' | 'entrance' | 'applicationFee'>;

/** A programme with nothing to say besides its name: no duration, intake, deadline, requirement or fee, and not entered by the institution. */
export function isPlainProgram(p: PlainFacts): boolean {
  return !p.byInstitution && p.durationYears === null && p.intakes.length === 0 && p.deadlines.length === 0 && p.minScores.length === 0 && p.documents.length === 0 && !p.entrance && p.applicationFee === null;
}

/** "Economics, Bachelor's degree" → "Economics": the level is already the heading of the list (English credential names only). */
export function withoutLevelSuffix(name: string): string {
  const cut = name.replace(/,\s*(?:associate|bachelor'?s|master'?s|doctoral|doctor'?s|post-?baccalaureate|first professional|undergraduate|graduate)\b[^,]*$/i, '').trim();
  return cut === '' ? name : cut;
}
