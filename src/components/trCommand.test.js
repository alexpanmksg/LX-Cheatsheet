import { describe, expect, it } from 'vitest';
import { GOALS, buildTr, changes, parseSet, planTr, rotated, runTr, shiftSets } from './trCommand.js';

const run = (flags, set1, set2 = '', text = 'x', more = {}) => runTr({ flags, set1, set2, text, ...more }, `${text}\n`);
const out = (...args) => run(...args).output?.replace(/\n$/, '');
const cmd = (s, o) => buildTr({ flags: [], set1: 'a', set2: 'b', text: 'x', ...s }, o);
const bytes = (set) => String.fromCharCode(...parseSet(set).flatMap((p) => p.bytes));

// Expected results come from GNU tr; the rules were compared with it on 8,000+ commands.
describe('tr preview', () => {
  it.each([
    [[], 'abc', 'xyz', 'cable', 'zxyle'],
    [[], '[:lower:][:upper:]', '[:upper:][:lower:]', 'lInuX', 'LiNUx'],
    [[], '0-9', 'X', 'a42', 'aXX'],
    [[], 'abc', 'xy', 'abc', 'xyy'],
    [['-t'], 'abc', 'xy', 'abc', 'xyc'],
    [[], 'ab', 'xyz', 'abz', 'xyz'],
    [['-d'], '[:punct:]', '', 'a.b!', 'ab'],
    [['-s'], ' ', '', 'a   b  c', 'a b c'],
    [['-s'], 'a-c', 'x', 'aabbcc', 'x'],
    [['-c', '-d'], '0-9\\n', '', 'a1b2', '12'],
    [['-c', '-s'], '[:alnum:]\\n', '_', 'a, b', 'a_b'],
    [['-d', '-s'], 'a', 'b', 'aabbcc', 'bcc'],
    [[], '[a-b]', '[x-y]', '[ab]', '[xy]'],
    [[], 'a-z', '[x*]', 'hello', 'xxxxx'],
    [[], '\\141', 'b', 'aa', 'bb'],
  ])('%j %s %s: %s → %s', (flags, a, b, text, want) => expect(out(flags, a, b, text)).toBe(want));

  it('works on bytes, like tr', () => expect(out([], 'é', 'e', 'é')).toBe('ee'));

  it.each([
    [[], 'z-a', 'x', /backwards/],
    [[], '[:foo:]', 'x', /no class/],
    [[], 'a-z', '[:digit:]', /Only/],
    [[], 'a-z', '[:upper:]', /line up/],
    [['-c'], '[:alpha:]', 'xy', /one single character/],
    [[], '', 'x', /Set 1 is empty/],
    [[], 'a', '', /Set 2 is empty/],
    [['-d', '-s'], 'a', '', /squeeze/],
    [[], '[a*]', 'x', /only works in set 2/],
  ])('explains why %j %s %s is refused', (flags, a, b, why) => expect(run(flags, a, b).error).toMatch(why));

  it('reads escapes, and - at the end as itself', () => {
    expect(bytes('\\n\\t\\\\')).toBe('\n\t\\');
    expect(bytes('a\\-c')).toBe('a-c');
    expect(bytes('ab-')).toBe('ab-');
  });
});

describe('tr command', () => {
  it('quotes text and sets', () => {
    expect(cmd({ text: "it's" })).toBe("echo 'it'\\''s' | tr 'a' 'b'");
    expect(cmd({ text: 'one\ntwo' })).toBe("printf '%s\\n' 'one' 'two' | tr 'a' 'b'");
    expect(cmd({ text: '-n' })).toBe("printf '%s\\n' '-n' | tr 'a' 'b'");
    expect(cmd({ text: '5%\ta' })).toBe("printf -- '5%%\\ta\\n' | tr 'a' 'b'");
  });
  it('joins flags, guards a leading dash and leaves set 2 out when it isn’t used', () => {
    expect(cmd({ flags: ['-d', '-c'] })).toBe("echo 'x' | tr -cd 'a'");
    expect(cmd({ flags: ['-s'], set2: '' })).toBe("echo 'x' | tr -s 'a'");
    expect(cmd({ set1: '-_' })).toBe("echo 'x' | tr -- '-_' 'b'");
    expect(cmd({ file: 'readme.txt', count: true })).toBe("tr 'a' 'b' < readme.txt | wc -c");
  });
  it('writes accents as escapes for the sandbox', () => {
    expect(cmd({ text: 'é', set1: 'é' }, { ascii: true })).toBe("printf -- '\\303\\251\\n' | tr '\\303\\251' 'b'");
  });
});

describe('tr goals', () => {
  it.each(GOALS.map((g) => [g.label, g]))('%s changes its sample and has no warnings', (_, g) => {
    const r = runTr(g, `${g.text}\n`);
    expect(r.error).toBeUndefined();
    expect(r.output).not.toBe(`${g.text}\n`);
    expect(r.tips.filter((t) => !t.startsWith('Set 2 is shorter'))).toEqual([]);
  });

  it('decodes every shift it encodes', () => {
    expect(rotated(3)).toBe('D-ZA-Cd-za-c');
    expect(rotated(1)).toBe('B-ZAb-za');
    for (let n = 1; n < 26; n++) {
      const s = shiftSets(n, false);
      const secret = out([], s.set1, s.set2, 'The Quick Fox, 42');
      const d = shiftSets(n, true);
      expect(out([], d.set1, d.set2, secret)).toBe('The Quick Fox, 42');
    }
  });
});

describe('tr tips', () => {
  const tips = (...a) => run(...a).tips.join(' ');
  it('catches the usual mistakes', () => {
    expect(tips([], 'cat', 'dog', 'cat')).toMatch(/not words/);
    expect(tips([], '[a-z]', '[A-Z]', 'cat')).toMatch(/brackets/);
    expect(tips([], '[:lower:]', '[:upper:]', 'cat')).toBe('');
    expect(tips(['-c', '-d'], '0-9', '', 'a1')).toMatch(/Line breaks/);
    expect(tips([], 'a-z', 'A-Z', 'café')).toMatch(/accented/);
    expect(tips(['-d'], '\\t\\s', '', 'boss')).toMatch(/letter s/);
    expect(tips(['-d'], '\\\\s', '', 'boss')).not.toMatch(/letter s/);
    expect(tips([], 'q', 'z', 'cat')).toMatch(/Nothing/);
    expect(tips(['-d', '-t'], 'c', '', 'cat')).toMatch(/-t/);
  });
  it('lists what each character becomes', () => {
    const state = { flags: [], set1: 'ab', set2: 'xy' };
    expect(changes(planTr(state), 'a', false)).toEqual([
      { from: 97, to: 120, used: true },
      { from: 98, to: 121, used: false },
    ]);
  });
});
