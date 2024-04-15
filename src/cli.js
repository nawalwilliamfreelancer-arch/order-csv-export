#!/usr/bin/env node
import 'dotenv/config';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { orders } from './shopify.js';
import { COLUMNS, orderToRows, buildSearch } from './rows.js';
import { toCsv } from './csv.js';

const { values } = parseArgs({
  options: {
    from: { type: 'string' },
    to: { type: 'string' },
    last: { type: 'string' },
    status: { type: 'string', default: 'any' },
    out: { type: 'string' },
  },
});

if (!process.env.SHOP || !process.env.ADMIN_TOKEN) {
  console.error('Set SHOP and ADMIN_TOKEN in .env first');
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
let { from, to } = values;

if (values.last) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - Number(values.last));
  from = d.toISOString().slice(0, 10);
  to = today;
}

const isDate = (s) => !s || /^\d{4}-\d{2}-\d{2}$/.test(s);
if (!isDate(from) || !isDate(to)) {
  console.error('Dates must look like 2025-01-31');
  process.exit(1);
}

const search = buildSearch({ from, to, status: values.status });
const out = values.out || `exports/orders-${from || 'start'}-${to || today}.csv`;

const rows = [];
let count = 0;
for await (const order of orders(search)) {
  rows.push(...orderToRows(order));
  count++;
  if (count % 250 === 0) console.log(`${count} orders...`);
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, toCsv(COLUMNS, rows));
console.log(`Wrote ${count} orders (${rows.length} rows) to ${out}`);
