/*
 * Minimal XLSX reader for the data jobs.
 *
 * An XLSX file is a zip of XML parts. This reads the shared strings and every
 * worksheet into plain arrays of rows, which is all the NBP workbook needs, so
 * the jobs avoid a large spreadsheet dependency. Cell styles, formulas and dates
 * are not interpreted: a cell holds its cached value as a string or a number.
 */

import { unzipSync, strFromU8 } from 'fflate';

const decodeEntities = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&');

const columnIndex = (ref) => {
  const letters = ref.replace(/\d+/g, '');
  let index = 0;
  for (const letter of letters) index = index * 26 + (letter.charCodeAt(0) - 64);
  return index - 1;
};

const readSharedStrings = (xml) => {
  if (!xml) return [];
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((match) =>
    decodeEntities([...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
  );
};

const readSheet = (xml, shared) => {
  const rows = [];
  for (const rowMatch of xml.matchAll(/<row[^>]*?r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowNumber = Number(rowMatch[1]) - 1;
    const cells = [];
    for (const cell of rowMatch[2].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cell[1];
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
      if (!ref) continue;
      const type = /t="(\w+)"/.exec(attrs)?.[1];
      const body = cell[2] ?? '';
      const raw = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
      let value = null;
      if (type === 's' && raw !== undefined) value = shared[Number(raw)] ?? null;
      else if (type === 'inlineStr')
        value = decodeEntities(/<t[^>]*>([\s\S]*?)<\/t>/.exec(body)?.[1] ?? '');
      else if (type === 'str' && raw !== undefined) value = decodeEntities(raw);
      else if (raw !== undefined) value = Number.isNaN(Number(raw)) ? raw : Number(raw);
      cells[columnIndex(ref)] = value;
    }
    rows[rowNumber] = cells;
  }
  return Array.from(rows, (row) => row ?? []);
};

export const readWorkbook = (buffer) => {
  const files = unzipSync(new Uint8Array(buffer));
  const text = (name) => (files[name] ? strFromU8(files[name]) : '');
  const shared = readSharedStrings(text('xl/sharedStrings.xml'));
  const workbook = text('xl/workbook.xml');
  const rels = text('xl/_rels/workbook.xml.rels');
  const targets = Object.fromEntries(
    [...rels.matchAll(/<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g)].map((m) => [
      m[1],
      m[2].replace(/^\/?(xl\/)?/, 'xl/'),
    ]),
  );
  return [...workbook.matchAll(/<sheet [^>]*?name="([^"]+)"[^>]*?r:id="([^"]+)"/g)].map((m) => ({
    name: decodeEntities(m[1]),
    rows: readSheet(text(targets[m[2]]), shared),
  }));
};
