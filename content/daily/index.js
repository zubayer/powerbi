// The 20 daily sessions in order. Shared by the home page, the daily view, the report and the tests.
import a from './days1.js'; import b from './days2.js'; import c from './days3.js';
export const DAYS = [...a, ...b, ...c].map((d, i) => ({ ...d, n: i + 1, minutes: 10 }));
export const day = id => DAYS.find(d => d.id === id);
export { REVIEWED } from './kit.js';
