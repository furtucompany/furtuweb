// Checks that every default in src/content/defaults.ts is described by src/content/sections.ts
// (anything not described would be silently dropped). Run: npx tsx scripts/check-content.ts
import { defaults } from '../src/content/defaults';
import { BLOCKS, blockFields } from '../src/content/blocks';
import { clean } from '../src/content/fields';
import { SECTIONS } from '../src/content/sections';

const sort = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sort(x)])) : v;

const diff = (a: unknown, b: unknown, path: string, out: string[]) => {
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff((a as never)[k], (b as never)[k], `${path}.${k}`, out);
  } else if (a !== b) out.push(`${path}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`);
};

let bad = 0;
const keys = new Set(SECTIONS.map((s) => s.key));
for (const k of Object.keys(defaults)) {
  if (keys.has(k)) continue;
  bad++;
  console.error(`✗ no section definition for "${k}"`);
}
for (const s of SECTIONS) {
  const d = (defaults as Record<string, unknown>)[s.key];
  if (!d) {
    bad++;
    console.error(`✗ no defaults for "${s.key}"`);
    continue;
  }
  const out: string[] = [];
  diff(sort(d), sort(clean(s.fields, d, d)), s.key, out);
  if (out.length) {
    bad++;
    console.error(`✗ ${s.key}\n  ${out.join('\n  ')}`);
  }
}
// every starting value of an addable section must be a field it has
for (const b of BLOCKS) {
  const names = new Set(blockFields(b).map((f) => f.key));
  const missing = Object.keys(b.start).filter((k) => !names.has(k));
  if (missing.length) {
    bad++;
    console.error(`✗ block "${b.type}" starts with unknown fields: ${missing.join(', ')}`);
  }
}
console.log(bad ? `${bad} problem(s)` : `✓ ${SECTIONS.length} sections match their defaults, ${BLOCKS.length} kinds of added section are valid`);
process.exit(bad ? 1 : 0);
