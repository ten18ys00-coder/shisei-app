// からだ図鑑の全項目（部位の順に並べる）
import { ANATOMY as BASE, REGION_ORDER, type AnatomyEntry } from './plates';
import { UPPER } from './m-upper';
import { LOWER } from './m-lower';

const ALL: AnatomyEntry[] = [...BASE, ...UPPER, ...LOWER];
export const MUSCLES: AnatomyEntry[] = REGION_ORDER.flatMap((r) => ALL.filter((e) => e.region === r));
export const MUSCLE_BY_ID: Record<string, AnatomyEntry> = Object.fromEntries(MUSCLES.map((e) => [e.id, e]));
