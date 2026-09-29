#!/usr/bin/env node

/**
 * Export a CSV worksheet for checking every exam preset against its official notification.
 *
 * Usage: npm run specs:review > spec-review.csv
 *
 * After checking an exam against its official notification, record it in src/data/spec-verification.json
 * (status "verified" with checkedOn, checkedBy, an official sourceUrl and officialSummary).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, 'src/data', file), 'utf8'));

const specs = readJson('exam-specs-v2.json');
const officialSites = readJson('official-sites.json');
const verification = readJson('spec-verification.json').exams;

const STATUS_ORDER = { unverified: 0, verified: 1 };

const fmt = (doc) => (doc ? `${doc.w}x${doc.h}px ${doc.minKB}-${doc.maxKB}KB` : '');
const csvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const headers = [
  'id', 'name', 'category', 'photo', 'signature', 'thumb_impression', 'declaration',
  'official_site', 'status', 'checked_on', 'checked_by', 'source_url',
];

const rows = specs.exams
  .map((exam) => {
    const v = verification[exam.id] ?? { status: 'unverified' };
    return [
      exam.id, exam.name, exam.category,
      fmt(exam.photo), fmt(exam.signature), fmt(exam.thumbImpression), fmt(exam.declaration),
      officialSites[exam.id] ?? '', v.status, v.checkedOn ?? '', v.checkedBy ?? '', v.sourceUrl ?? '',
    ];
  })
  .sort((a, b) => STATUS_ORDER[a[8]] - STATUS_ORDER[b[8]]);

process.stdout.write([headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n') + '\n');

const counts = rows.reduce((acc, row) => ({ ...acc, [row[8]]: (acc[row[8]] ?? 0) + 1 }), {});
process.stderr.write(`${rows.length} exams: ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}\n`);
