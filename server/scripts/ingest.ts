import { parse } from 'csv-parse/sync';
import { readFileSync } from 'node:fs';
import * as z from 'zod';

// ****** LOADING AND INSPECTING ******

// load and parse the csv
const fileContent = readFileSync('../data/Amorocho_et_al_raw_argos.csv', 'utf-8');
const rows = parse(fileContent, { columns: true });

// get a row count and print the first two rows
console.log(`${rows.length} rows`);
console.log('First two rows:');
rows.slice(0, 2).forEach(r => console.log(r));

// count empty entires per column to see
const numEmptyEntriesPerCol: Record<string, number> = {};

// seed map with columns and a value of zero to begin
for (const key of Object.keys(rows[0])) {
  numEmptyEntriesPerCol[key] = 0;
}

// traverse and count
for (const row of rows) {
  for (const [key, val] of Object.entries(row)) {
    if (val.trim() === '') numEmptyEntriesPerCol[key]++;
  }
}

// display results
console.log("Number of empty entries for each field in the csv:");
for (const [column, emptyCount] of Object.entries(numEmptyEntriesPerCol)) {
  console.log(column, emptyCount);
}


// ****** VALIDATING (USING ZOD LIBRARY) ******

const rowSchema = z.object({
  tag_id: z.string().min(1),
  lc: z.enum(["3", "2", "1", "0", "A", "B", "Z"]),
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  ccl: z.coerce.number().positive().max(200),
  ms_id: z.coerce.number().positive().int(),
  dateCOT: z.string().regex(/^\d{1,2}\/\d{1,2}\/\d{4} \d{1,2}:\d{2}$/)
});


