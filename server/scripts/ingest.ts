import { parse } from 'csv-parse/sync';
import { readFileSync } from 'node:fs';

const fileContent = readFileSync('../data/Amorocho_et_al_raw_argos.csv', 'utf-8');
const rows = parse(fileContent, { columns: true });


console.log("Number of rows: ", rows.length);

console.log("First two rows:");

rows.slice(0, 2).forEach(r => console.log(r));
