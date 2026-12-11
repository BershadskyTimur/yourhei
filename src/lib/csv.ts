/**
 * One cell of a CSV file that will be opened in a spreadsheet. Text that starts with = + - @ (also after ";" or a new line) is
 * run as a formula there, and the texts come from visitors and open sources: it gets an apostrophe in front.
 */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (typeof value !== 'number') s = s.replace(/(^|[;\t\r\n])(?=[=+\-@])/g, "$1'");
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
