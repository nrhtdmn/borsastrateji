// Hazır + kullanıcı stratejilerinin tek listesi
import { STRATEGIES, fromCustom, defaults } from './strategies.js';
import { S } from './store.js';
export function allStrategies() { return [...STRATEGIES, ...S.customStrats.map(fromCustom)]; }
export function getStrategy(id) { return allStrategies().find(s => s.id === id); }
export { defaults };
