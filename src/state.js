// The single progress store used by every view.
import { Store } from './store.js';
let ls = null; try { ls = window.localStorage; ls.getItem('x'); } catch { ls = null; }
export const store = new Store(ls);
