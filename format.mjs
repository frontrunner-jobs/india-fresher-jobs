// Pure helpers for the India fresher jobs list: no network, no files. update.mjs fetches the
// Frontrunner Jobs API and writes README.md with these; the tests in the main repo
// (tests/public-lists-india-fresher.test.ts) run them on fixture answers.

/** The searches that make up the list: entry-level roles, and internships, in India, posted in
 *  the last 14 days, newest first. The API's own vocabulary (see https://jobsfrontrunner.com/api/v1). */
export const SEARCHES = [
  { place: 'India', level: 'entry', since: '14', sort: 'new' },
  { place: 'India', type: 'internship', since: '14', sort: 'new' },
];
/** Pages read per search (24 jobs a page), and rows kept in the table. */
export const MAX_PAGES = 10;
export const MAX_ROWS = 300;
/** Who sent the visitor, on every link (utm_source). */
export const SOURCE = 'github';

/** The API address for one page of one search. */
export function searchUrl(base, search, page) {
  const u = new URL('/api/v1/jobs', base);
  for (const [k, v] of Object.entries(search)) u.searchParams.set(k, v);
  u.searchParams.set('source', SOURCE);
  if (page > 1) u.searchParams.set('page', String(page));
  return u.toString();
}

/** Every job of several answers, each once (by its page), newest first, at most `max`. */
export function mergeJobs(answers, max = MAX_ROWS) {
  const seen = new Map();
  for (const a of answers) {
    for (const j of Array.isArray(a?.jobs) ? a.jobs : []) {
      if (!j || typeof j.url !== 'string' || !j.title) continue;
      const key = j.url.split('?')[0];
      if (!seen.has(key)) seen.set(key, j);
    }
  }
  return [...seen.values()]
    .sort((x, y) => String(y.posted ?? '').localeCompare(String(x.posted ?? '')))
    .slice(0, max);
}

/** Text safe inside a markdown table cell. */
export function cell(v) {
  return String(v ?? '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim() || '-';
}

/** Our job page, tagged with where the visitor came from. The API already tags it; this makes
 *  sure, whatever it returned. */
export function tagged(url) {
  try {
    const u = new URL(url);
    u.searchParams.set('utm_source', SOURCE);
    if (!u.searchParams.get('utm_medium')) u.searchParams.set('utm_medium', 'api');
    return u.toString();
  } catch {
    return url;
  }
}

/** The markdown table. */
export function table(jobs) {
  if (!jobs.length) return '_No open fresher roles right now. The list updates every 6 hours._';
  const head = '| Company | Role | Place | Posted | Link |\n| --- | --- | --- | --- | --- |';
  const rows = jobs.map((j) => `| ${cell(j.company)} | ${cell(j.title)} | ${cell(j.place)} | ${cell(j.posted)} | [View and apply](${tagged(j.url)}) |`);
  return `${head}\n${rows.join('\n')}`;
}

/** The README: the template with its three slots filled. */
export function readme(template, jobs, now = new Date()) {
  return template
    .replaceAll('{{COUNT}}', String(jobs.length))
    .replaceAll('{{UPDATED}}', now.toISOString().replace(/\.\d{3}Z$/, 'Z').replace('T', ' ').replace('Z', ' UTC'))
    .replaceAll('{{TABLE}}', table(jobs));
}
