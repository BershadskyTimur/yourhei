import { studyCostCsv, studyCostRows } from '@/lib/research/study-cost';

/** The table of the study cost research as a file, at its own address (linked from the page and from its Dataset markup). */
export const dynamic = 'force-static';

export function GET() {
  return new Response(studyCostCsv(studyCostRows()), {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="yourhei-study-and-living-costs-2026-27.csv"', 'x-robots-tag': 'noindex' },
  });
}
