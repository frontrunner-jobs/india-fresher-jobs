// What this list asks the Frontrunner Jobs API for, and how it shows it. update.mjs reads this.
// The API's vocabulary: https://jobsfrontrunner.com/api/v1
export default {
  name: 'india-fresher-jobs',
  // Links carry utm_source=github and utm_medium=api only, as they always have.
  campaign: null,
  // Entry-level roles, and internships, in India, posted in the last 14 days, newest first.
  searches: [
    { place: 'India', level: 'entry', since: '14', sort: 'new' },
    { place: 'India', type: 'internship', since: '14', sort: 'new' },
  ],
  maxPages: 10,
  maxRows: 300,
  columns: ['company', 'title', 'place', 'posted', 'link'],
  empty: 'No open fresher roles right now. The list updates every 6 hours.',
};
