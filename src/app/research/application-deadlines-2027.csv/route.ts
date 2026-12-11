import { deadlineStudy, deadlineStudyCsv } from '@/lib/research/deadlines-2027';

/** The table of the deadline study as a file, at its own address (linked from the page and from its Dataset markup). */
export const dynamic = 'force-static';

export function GET() {
  return new Response(deadlineStudyCsv(deadlineStudy()), {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="yourhei-application-deadlines-2027.csv"', 'x-robots-tag': 'noindex' },
  });
}
