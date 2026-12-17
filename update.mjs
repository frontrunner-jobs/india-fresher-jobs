// Fetches open fresher roles in India from the Frontrunner Jobs API and writes README.md.
// Run by .github/workflows/update.yml every 6 hours. Node 20 or later, no packages, no secrets.
//   node update.mjs            # writes README.md next to this file
//   API_BASE=http://localhost:3101 node update.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { MAX_PAGES, SEARCHES, mergeJobs, readme, searchUrl } from './format.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.API_BASE || 'https://jobsfrontrunner.com';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'india-fresher-jobs-list (github actions)' } });
    if (res.ok) return res.json();
    // 429 and 503 say "try again in a minute" (Retry-After); anything else is a real failure.
    if ((res.status === 429 || res.status === 503) && attempt < 4) { await pause(65_000); continue; }
    throw new Error(`${url} answered ${res.status}`);
  }
}

const answers = [];
for (const search of SEARCHES) {
  for (let page = 1; page <= MAX_PAGES; page++) {
    const a = await getJson(searchUrl(base, search, page));
    answers.push(a);
    const size = Number(a.page_size) || 24;
    if (!Array.isArray(a.jobs) || a.jobs.length < size || page * size >= Number(a.total)) break;
    await pause(2_500); // well inside the API's per-minute limit
  }
}
const jobs = mergeJobs(answers);
const template = await readFile(path.join(here, 'README.template.md'), 'utf8');
await writeFile(path.join(here, 'README.md'), readme(template, jobs));
console.log(`README.md: ${jobs.length} roles`);
