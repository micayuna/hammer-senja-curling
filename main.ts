// main.ts — hand in BUTTON OR BUST: copy game/ + screenshots/ to /output
// and write dossier.json with the kit's buildDossier (caps: text 163840 B).
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = new URL('.', import.meta.url).pathname;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const dossier = buildDossier(join(out, 'game'), join(out, 'screenshots'), { text_max_bytes: 163840 });
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('BUTTON OR BUST dossier written:', dossier.length, 'bytes, text_max_bytes 163840');
