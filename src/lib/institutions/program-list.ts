import type { ProgramDetail } from './program-detail';

// What the institution page lists. The largest universities have more than 1 000 programme rows: written out as cards that was
// 3 MB of HTML (10.12.2026), more than a search engine reads of one page. So copies are shown once, the first programmes are
// full cards, the next ones short lines, and the rest are only counted.

/** Full cards on one page, shared between the levels. */
export const FULL_CARDS = 30;
/** Short lines under the cards, shared between the levels. */
export const SHORT_LINES = 300;

const sorted = (list: readonly unknown[]): string[] => list.map((x) => JSON.stringify(x)).sort();

/** Programmes that would look exactly the same (everything but the row id) are kept once, the first of them. */
export function uniquePrograms(programs: readonly ProgramDetail[]): ProgramDetail[] {
  const seen = new Set<string>();
  return programs.filter((p) => {
    const { languages, intakes, tuition, deadlines, ...rest } = p;
    const key = JSON.stringify([{ ...rest, id: '' }, sorted(languages), sorted(intakes), sorted(tuition), sorted(deadlines)]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** The one price of a short line: for students from abroad when the programme has it, else the first one given. */
export function mainPrice(tuition: ProgramDetail['tuition']): ProgramDetail['tuition'][number] | undefined {
  const priced = tuition.filter((t) => t.amount !== null);
  return priced.find((t) => t.appliesTo === 'international') ?? priced.find((t) => t.appliesTo === 'all') ?? priced[0];
}

/** How much a card would tell: a price (or "free") counts most, then a date ahead. */
function weight(p: ProgramDetail, today: string): number {
  const priced = p.free || p.tuition.some((t) => t.amount !== null);
  const dated = p.deadlines.some((d) => d.date !== null && d.date >= today);
  return (priced ? 2 : 0) + (dated ? 1 : 0);
}

/** `total` places handed out one by one to the groups in turn, so that every level gets some. */
function share(sizes: readonly number[], total: number): number[] {
  const given = sizes.map(() => 0);
  let left = total;
  while (left > 0 && sizes.some((n, i) => given[i]! < n)) {
    for (let i = 0; i < sizes.length && left > 0; i++) {
      if (given[i]! < sizes[i]!) {
        given[i]!++;
        left--;
      }
    }
  }
  return given;
}

export interface ProgramGroup {
  level: string;
  cards: ProgramDetail[];
  lines: ProgramDetail[];
  /** programmes of this level that are not written on the page at all */
  unlisted: number;
}

/** The programmes of each level (in the order of `levels`), the most informative first. */
export function groupPrograms(programs: readonly ProgramDetail[], levels: readonly string[], today: string): ProgramGroup[] {
  const groups = levels
    .map((level) => ({ level, items: programs.filter((p) => p.level === level).sort((a, b) => weight(b, today) - weight(a, today)) }))
    .filter((g) => g.items.length > 0);
  const cards = share(groups.map((g) => g.items.length), FULL_CARDS);
  const lines = share(groups.map((g, i) => g.items.length - cards[i]!), SHORT_LINES);
  return groups.map((g, i) => ({
    level: g.level,
    cards: g.items.slice(0, cards[i]),
    lines: g.items.slice(cards[i], cards[i]! + lines[i]!),
    unlisted: g.items.length - cards[i]! - lines[i]!,
  }));
}
