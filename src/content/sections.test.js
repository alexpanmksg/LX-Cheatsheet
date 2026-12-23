import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECTIONS, SECTION_GROUPS, SANDBOX } from './sections.js';
import { tokenizeShell } from '../components/shellTokens.js';

// Whether each example prints what it says is checked in the real sandbox by
// `npm run check:snippets`. These tests check the shape the UI relies on.
describe('cheatsheet content', () => {
  it('has the 36 sections in course order', () => {
    expect(SECTIONS.map((s) => s.label)).toEqual([
      'Command anatomy',
      'Who and where am I',
      'Getting help',
      'Paths and cd',
      'Listing and finding',
      'Reading with cat',
      'Create, copy, move',
      'Reading a session',
      'Users and accounts',
      'Permissions and chmod',
      'Special bits and ACLs',
      'sudo and su',
      'Installing software',
      'Processes',
      'Networking',
      'Logs and pipes',
      'Searching with grep',
      'Counting with wc',
      'head and tail',
      'awk, sort, uniq',
      'Swapping characters with tr',
      'Editing text with sed',
      'Ports and services',
      'SSH',
      'FTP',
      'Web servers',
      'SMB shares',
      'Writing and running scripts',
      'Variables and input',
      'Conditions and case',
      'Loops',
      'Functions',
      'Fixing broken scripts',
      'A log analysis script',
      'Encoding, archives and hashes',
      'Comparing lists and epoch time',
    ]);
  });

  it('numbers sections 01–36 with unique ids', () => {
    expect(SECTIONS.map((s) => s.num)).toEqual(SECTIONS.map((_, i) => String(i + 1).padStart(2, '0')));
    const ids = [...SECTIONS, SANDBOX].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('puts every section in a known group', () => {
    const groups = SECTION_GROUPS.map((g) => g.id);
    for (const s of [...SECTIONS, SANDBOX]) expect(groups).toContain(s.group);
  });

  it('links only to explainer scenes that exist', () => {
    const html = readFileSync(new URL('../../public/explainer/index.html', import.meta.url), 'utf8');
    for (const s of SECTIONS) if (s.explainer) expect(html).toContain(`id="${s.explainer}"`);
  });

  it('only uses widgets SectionView knows', () => {
    for (const s of SECTIONS) if (s.widget) expect(['permcalc', 'nmap', 'tr']).toContain(s.widget);
  });

  it('only shows scripts the sandbox has', () => {
    for (const ex of SECTIONS.flatMap((s) => s.examples)) {
      if (ex.script) expect(existsSync(new URL(`../../sandbox/files/home/scripts/${ex.script}`, import.meta.url)), ex.script).toBe(true);
    }
  });

  it('has unique example titles (check:snippets --fix finds examples by title)', () => {
    const titles = SECTIONS.flatMap((s) => s.examples.map((e) => e.title));
    expect(new Set(titles).size).toBe(titles.length);
  });

  it.each(SECTIONS.map((s) => [s.label, s]))('%s has a reference table, examples with output and closed backticks', (_, s) => {
    expect(s.ref.length).toBeGreaterThan(0);
    expect(s.examples.length).toBeGreaterThan(0);
    for (const ex of s.examples) {
      expect(ex.title).toBeTruthy();
      expect(ex.code).toBeTruthy();
      expect(typeof ex.out).toBe('string');
      expect(ex.out.length, `${ex.title} has no output yet`).toBeGreaterThan(0);
    }
    for (const text of [s.lead, ...(s.traps ?? []), ...s.examples.map((e) => e.note ?? '')]) {
      expect(text.split('`').length % 2).toBe(1);
    }
  });
});

describe('shell highlighter', () => {
  const kinds = (line) => tokenizeShell(line)[0].filter(([, c]) => c).map(([t, c]) => `${c}:${t}`);

  it('marks the command after each pipe', () => {
    expect(kinds("grep 'x' f | sort | uniq -c")).toEqual([
      'tok-cmd:grep',
      "tok-string:'x'",
      'tok-op:|',
      'tok-cmd:sort',
      'tok-op:|',
      'tok-cmd:uniq',
      'tok-flag:-c',
    ]);
  });

  it('treats the word after sudo as a command and $VARS as variables', () => {
    expect(kinds('sudo cat $HOME')).toEqual(['tok-cmd:sudo', 'tok-cmd:cat', 'tok-var:$HOME']);
  });

  it('marks keywords and the commands after them', () => {
    expect(kinds('for f in a b; do echo $f; done')).toEqual([
      'tok-key:for', 'tok-key:in', 'tok-op:;', 'tok-key:do', 'tok-cmd:echo', 'tok-var:$f', 'tok-op:;', 'tok-key:done',
    ]);
    expect(kinds('  quick) ports=22 ;;')).toEqual(['tok-op:;;']);
    expect(kinds('count=$((count - 1))')).toEqual([]);
    expect(kinds('echo for in do')).toEqual(['tok-cmd:echo']);
  });

  it('leaves escaped dollars alone', () => {
    expect(kinds('echo "\\$1 is $1"')).toEqual(['tok-cmd:echo', 'tok-string:"\\$1 is ', 'tok-var:$1', 'tok-string:"']);
  });
});
