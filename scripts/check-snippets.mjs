// Runs every cheatsheet example in the real sandbox (v86 restoring
// public/alpine/state.bin.zst, headless) and compares what it prints with the
// `out` written in src/content/sections.js.
//
// Each section gets a fresh machine and runs its examples in order, so later
// examples can use files made by earlier ones. Examples marked `check: false`
// (times, PIDs, man pages, downloads) are skipped.
//
//   npm run check:snippets                 check everything
//   npm run check:snippets -- grep wc      only these section ids
//   npm run check:snippets -- --fix        write the real output into sections.js
import { readFileSync, writeFileSync } from 'node:fs';
import { bootVM } from './vm.mjs';
import { SECTIONS } from '../src/content/sections.js';

const args = process.argv.slice(2);
const fix = args.includes('--fix');
const only = args.filter((a) => !a.startsWith('--'));
const SRC = new URL('../src/content/sections.js', import.meta.url);

let failed = 0;
let checked = 0;
const fixes = []; // [title, newOut]

for (const section of SECTIONS) {
  if (only.length && !only.includes(section.id)) continue;
  const examples = section.examples.filter((ex) => ex.check !== false);
  if (!examples.length) continue;
  process.stdout.write(`${section.num} ${section.label}: `);
  const vm = await bootVM();
  for (const ex of section.examples) {
    if (ex.check === false) {
      // Still run it, so later examples see the same state the user would.
      if (ex.setup !== false) await runExample(vm, ex);
      continue;
    }
    checked++;
    const got = await runExample(vm, ex);
    if (got === (ex.out ?? '')) {
      process.stdout.write('✓');
    } else {
      failed++;
      process.stdout.write('✗');
      fixes.push([ex.title, got]);
      if (!fix) console.log(`\n✗ ${section.num} ${section.label} / ${ex.title}\n--- expected\n${ex.out}\n--- got\n${got}\n`);
    }
  }
  console.log();
  await vm.destroy();
}

async function runExample(vm, ex) {
  if (ex.cwd) await vm.runLine(`cd ${ex.cwd}`);
  const outs = [];
  const passwords = [...(ex.passwords ?? [])]; // shared by the example's lines
  for (const line of ex.code.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    // nmap -sV can take 30 s in the emulator, more on a slow CI machine.
    const timeout = /\bnmap\b/.test(line) ? 120000 : 30000;
    const r = await vm.runLine(line, { passwords, timeout });
    if (r.out) outs.push(r.out);
    if (r.timedOut) outs.push('[timed out]');
  }
  return outs.join('\n');
}

if (fix && fixes.length) {
  let src = readFileSync(SRC, 'utf8');
  for (const [title, out] of fixes) {
    const t = src.indexOf(`title: ${JSON.stringify(title).replace(/^"|"$/g, "'")}`);
    const at = t >= 0 ? t : src.indexOf(`title: ${JSON.stringify(title)}`);
    if (at < 0) {
      console.log(`! could not find "${title}" in sections.js`);
      continue;
    }
    const o = src.indexOf('out: `', at);
    const close = src.indexOf('`,', o + 6);
    const escaped = out.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
    src = src.slice(0, o) + 'out: `' + escaped + src.slice(close);
  }
  writeFileSync(SRC, src);
  console.log(`Wrote ${fixes.length} outputs into src/content/sections.js. Read the diff before committing.`);
}

console.log(`${checked - failed} of ${checked} examples print what the cheatsheet says.`);
process.exit(failed && !fix ? 1 : 0);
