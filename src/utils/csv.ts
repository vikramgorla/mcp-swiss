/**
 * Shared CSV reader for the open-data exports modules download: BFS vote
 * results (comma-separated) and MeteoSwiss OGD files (semicolon-separated,
 * ISO-8859-1, CRLF). Handles quoted fields with embedded delimiters, quotes
 * and newlines (RFC 4180). Fields are sliced rather than built char by char,
 * which keeps the 10 MB BFS canton file at about 50 MB of memory instead of
 * about 240 MB.
 */

export type CsvRow = Record<string, string>;

export interface CsvOptions {
  /** Field separator (default ","). */
  delimiter?: string;
  /** Trim whitespace around headers and values (default false). */
  trim?: boolean;
}

/** Rows of the text as string arrays, without empty lines. */
export function parseCsvTable(text: string, delimiter = ","): string[][] {
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  const n = body.length;
  let i = 0;

  while (i < n) {
    let field: string;
    if (body[i] === '"') {
      i++;
      field = "";
      for (;;) {
        const q = body.indexOf('"', i);
        if (q === -1) {
          field += body.slice(i);
          i = n;
          break;
        }
        field += body.slice(i, q);
        i = q + 1;
        if (body[i] === '"') {
          field += '"';
          i++;
        } else {
          break;
        }
      }
      // Anything between a closing quote and the next separator is kept.
      const start = i;
      while (i < n && body[i] !== delimiter && body[i] !== "\n") i++;
      field += body.slice(start, i);
      if (field.endsWith("\r")) field = field.slice(0, -1);
    } else {
      const start = i;
      while (i < n && body[i] !== delimiter && body[i] !== "\n") i++;
      field = body.slice(start, i);
      if (field.endsWith("\r")) field = field.slice(0, -1);
    }

    row.push(field);
    if (i >= n || body[i] === "\n") {
      rows.push(row);
      row = [];
    }
    i++;
  }
  // Text ending in a separator leaves a row open with one more, empty, field.
  if (row.length) {
    row.push("");
    rows.push(row);
  }

  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

/** Rows keyed by the header line. Blank lines are skipped. */
export function parseCsv(text: string, options: CsvOptions = {}): CsvRow[] {
  const { delimiter = ",", trim = false } = options;
  const clean = trim ? (s: string) => s.trim() : (s: string) => s;
  const [header, ...data] = parseCsvTable(text, delimiter);
  if (!header) return [];
  const names = header.map(clean);
  return data.map((r) => {
    const row: CsvRow = {};
    names.forEach((name, k) => {
      if (name) row[name] = clean(r[k] ?? "");
    });
    return row;
  });
}
