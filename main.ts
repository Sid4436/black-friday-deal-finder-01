// Tagwise, a Black Friday deal finder, handed in for make.fun's black-friday-deal-finder-01.
// The site is app/: plain static files (ES modules + one stylesheet), deals held in app/data/, nothing loaded
// from another origin. This program copies app/ and screenshots/ to the output folder and writes dossier.json
// with the kit's unchanged vendor/makefun-frontend.ts. Outside the grader, MAKEFUN_OUTPUT_DIR replaces /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyInto(name: string): void {
  const from = join(root, name);
  mkdirSync(join(out, name), { recursive: true });
  if (existsSync(from)) cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyInto('app');
copyInto('screenshots');

// The scorer's caps: at most 4 screenshots of 256 KiB each, 993 app entries, 16 MiB of app files, a 160 KiB text.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

const shots = readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.'));
console.log(`wrote ${join(out, 'dossier.json')} (${dossier.byteLength} bytes, ${shots.length} screenshots)`);
