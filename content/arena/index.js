// The question bank of the Practice Arena: 65 questions of its own, and the cases of the practice tools as links.
import { READ } from './read.js'; import { NUMBERS } from './numbers.js'; import { FORMULAS } from './formulas.js'; import { ORDERS } from './orders.js'; import { MISTAKES } from './mistakes.js';
import { CLINIC, PQ_CASES, MODEL_CASES, CHARTS } from '../practice.js';
/** The order of the types is the order of the five daily questions. */
export const TYPES = { chart: 'Read a chart', number: 'Calculate a number', dax: 'Finish a formula', order: 'Put steps in order', mistake: 'Find the mistake' };
export const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
export const TOPICS = ['Prepare data', 'Data model', 'DAX', 'Charts', 'Factory KPIs', 'Publish and share'];
export const QUESTIONS = [...READ, ...NUMBERS, ...FORMULAS, ...ORDERS, ...MISTAKES];
const MAP = new Map(QUESTIONS.map(q => [q.id, q])); export const question = id => MAP.get(id);
const tool = (key, list, topic, level) => list.map(c => ({ id: `${key}:${c.id}`, type: 'lab', topic, level, title: c.title || c.q, href: `#/practice/${key}/${c.id}` }));
export const LABS = [...tool('clinic', CLINIC, 'DAX', 2), ...tool('model', MODEL_CASES, 'Data model', 2), ...tool('charts', CHARTS, 'Charts', 1), ...tool('power-query', PQ_CASES, 'Prepare data', 3)];
export const BANK = [...QUESTIONS, ...LABS];
