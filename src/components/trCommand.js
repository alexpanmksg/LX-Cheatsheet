// The logic behind the tr command builder: a small copy of GNU tr, so the page
// can show the result while you type, plus the command, tips and goals.
//
// tr works on bytes, so everything here does too: text goes in and out as
// UTF-8. The set rules (ranges, classes, [c*n], escapes, what is refused)
// follow GNU coreutils and were compared with the real tr.

const chars = (from, to) => Array.from({ length: to.charCodeAt() - from.charCodeAt() + 1 }, (_, i) => from.charCodeAt() + i);
const UPPER = chars('A', 'Z');
const LOWER = chars('a', 'z');
const DIGIT = chars('0', '9');
const sorted = (...lists) => lists.flat().sort((a, b) => a - b);
const PUNCT = chars('!', '~').filter((c) => ![UPPER, LOWER, DIGIT].some((l) => l.includes(c)));

/** The 12 class names tr knows, each as its list of bytes in order. */
export const CLASSES = {
  alnum: sorted(DIGIT, UPPER, LOWER),
  alpha: sorted(UPPER, LOWER),
  blank: [9, 32],
  cntrl: [...Array(32).keys(), 127],
  digit: DIGIT,
  graph: chars('!', '~'),
  lower: LOWER,
  print: chars(' ', '~'),
  punct: PUNCT,
  space: [9, 10, 11, 12, 13, 32],
  upper: UPPER,
  xdigit: sorted(DIGIT, chars('A', 'F'), chars('a', 'f')),
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const code = (c) => c.charCodeAt();
const ESCAPES = { a: 7, b: 8, f: 12, n: 10, r: 13, t: 9, v: 11, '\\': 92 };

export class TrError extends Error {}

/** Bytes of a set after backslash escapes; `esc` marks the ones that were escaped. */
function unescape(text) {
  const raw = encoder.encode(text);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== 92 || i === raw.length - 1) {
      out.push({ b: raw[i], esc: false });
      continue;
    }
    const next = String.fromCharCode(raw[++i]);
    if (next in ESCAPES) out.push({ b: ESCAPES[next], esc: true });
    else if (/[0-7]/.test(next)) {
      let n = Number(next);
      for (let k = 0; k < 2 && raw[i + 1] >= 48 && raw[i + 1] <= 55 && n * 8 + raw[i + 1] - 48 < 256; k++) n = n * 8 + raw[++i] - 48;
      out.push({ b: n, esc: true });
    } else out.push({ b: raw[i], esc: true });
  }
  return out;
}

/** Splits a set into parts: { bytes, kind: 'char' | 'range' | 'class' | 'equiv' | 'repeat', name?, fill? } */
export function parseSet(text) {
  const s = unescape(text);
  const is = (i, c) => i < s.length && !s[i].esc && s[i].b === code(c);
  const parts = [];
  let i = 0;
  while (i + 2 < s.length) {
    if (is(i, '[')) {
      const starRepeat = (at) => {
        // [c*] or [c*n]; null = not this construct
        if (!is(at + 1, '*')) return null;
        for (let end = at + 2; end < s.length && !s[end].esc; end++) {
          if (s[end].b !== code(']')) continue;
          const digits = String.fromCharCode(...s.slice(at + 2, end).map((x) => x.b));
          const octal = digits[0] === '0';
          if (digits && !(octal ? /^[0-7]+$/ : /^\d+$/).test(digits)) throw new TrError(`“${digits}” isn’t a number, so tr can’t repeat a character that many times.`);
          return { count: digits ? parseInt(digits, octal ? 8 : 10) : 0, end };
        }
        return null;
      };
      const kind = is(i + 1, ':') ? ':' : is(i + 1, '=') ? '=' : null;
      if (kind) {
        let close = i + 2;
        while (close < s.length - 1 && !(is(close, kind) && is(close + 1, ']'))) close++;
        if (close < s.length - 1) {
          const inner = s.slice(i + 2, close).map((x) => x.b);
          const name = String.fromCharCode(...inner);
          if (!inner.length) throw new TrError(`\`[${kind}${kind}]\` is missing what goes in the middle.`);
          const good = kind === ':' ? Object.hasOwn(CLASSES, name) : inner.length === 1;
          if (good) {
            parts.push(kind === ':' ? { kind: 'class', name, bytes: CLASSES[name] } : { kind: 'equiv', bytes: inner });
            i = close + 2;
            continue;
          }
          let k = i + 3; // [:*] and [=*3] are repeats of ":" and "="
          while (k < s.length && s[k].b >= 48 && s[k].b <= 57) k++;
          if (!(is(i + 2, '*') && is(k, ']'))) {
            throw new TrError(kind === ':' ? `tr has no class called “${name}”. It knows: ${Object.keys(CLASSES).join(', ')}.` : '`[=c=]` holds exactly one character.');
          }
        }
      }
      const rep = starRepeat(i + 1);
      if (rep) {
        const b = s[i + 1].b;
        parts.push(rep.count ? { kind: 'repeat', bytes: Array(Math.min(rep.count, 512)).fill(b) } : { kind: 'repeat', bytes: [], fill: b });
        i = rep.end + 1;
        continue;
      }
    }
    if (is(i + 1, '-')) {
      const [a, b] = [s[i].b, s[i + 2].b];
      if (a > b) throw new TrError(`The range ${charName(a)} to ${charName(b)} runs backwards. Put the earlier character first.`);
      parts.push({ kind: 'range', bytes: Array.from({ length: b - a + 1 }, (_, k) => a + k) });
      i += 3;
    } else {
      parts.push({ kind: 'char', bytes: [s[i].b] });
      i++;
    }
  }
  for (; i < s.length; i++) parts.push({ kind: 'char', bytes: [s[i].b] });
  return parts;
}

const flat = (parts) => parts.flatMap((p) => p.bytes);
const isCase = (p) => p?.kind === 'class' && (p.name === 'upper' || p.name === 'lower');

/** What the flags do with set 2: 'none' | 'needed' | 'optional'. */
export function set2Use(flags) {
  const d = flags.includes('-d');
  const s = flags.includes('-s');
  if (d) return s ? 'needed' : 'none';
  return s ? 'optional' : 'needed';
}

/**
 * Works out what tr will do. Throws TrError when tr would refuse.
 * Returns { map: Map(byte → byte), remove: Set, squeeze: Set, extended, ignored }
 */
export function planTr({ flags, set1, set2 }) {
  const d = flags.includes('-d');
  const s = flags.includes('-s');
  const c = flags.includes('-c');
  const t = flags.includes('-t');
  const use = set2Use(flags);
  const two = use === 'needed' || (use === 'optional' && set2 !== '');
  const translating = two && !d;

  const p1 = parseSet(set1);
  if (p1.some((p) => p.fill !== undefined)) throw new TrError('`[c*]` only works in set 2.');
  const b1 = flat(p1);
  const in1 = new Set(b1);
  const all = Array.from({ length: 256 }, (_, i) => i);
  const chosen = c ? all.filter((b) => !in1.has(b)) : b1;
  const plan = { map: new Map(), remove: new Set(), squeeze: new Set(), extended: 0, ignored: 0, last: null, chosen, translating };

  if (!two) {
    (d ? plan.remove : plan.squeeze).clear();
    for (const b of chosen) (d ? plan.remove : plan.squeeze).add(b);
    return plan;
  }

  const p2 = parseSet(set2);
  const fills = p2.filter((p) => p.fill !== undefined);
  if (fills.length > 1) throw new TrError('Set 2 can hold only one `[c*]`.');

  if (!translating) {
    if (fills.length) throw new TrError('`[c*]` only works when tr swaps characters, not with `-d`.');
    plan.remove = new Set(chosen);
    plan.squeeze = new Set(flat(p2));
    return plan;
  }

  if (fills.length) {
    const room = Math.max(0, chosen.length - flat(p2).length);
    fills[0].bytes = Array(room).fill(fills[0].fill);
  }
  if (p2.some((p) => p.kind === 'equiv')) throw new TrError('`[=c=]` can’t be in set 2 when swapping characters.');
  const other = p2.find((p) => p.kind === 'class' && !isCase(p));
  if (other) throw new TrError(`Only \`[:upper:]\` and \`[:lower:]\` can be in set 2. Write the characters out instead of \`[:${other.name}:]\`.`);

  // [:upper:] / [:lower:] in set 2 must line up with one of them in set 1.
  if (p2.some(isCase)) {
    const starts = new Map();
    let at = 0;
    for (const p of p1) {
      if (isCase(p)) starts.set(at, p);
      at += p.bytes.length;
    }
    at = 0;
    for (const p of p2) {
      if (isCase(p) && at <= b1.length && !starts.has(at)) {
        throw new TrError(`\`[:${p.name}:]\` in set 2 has to line up with \`[:upper:]\` or \`[:lower:]\` in set 1.`);
      }
      at += p.bytes.length;
    }
  }

  const b2 = flat(p2);
  if (chosen.length > b2.length && !t) {
    if (!b2.length) throw new TrError('Set 2 is empty, so tr doesn’t know what to swap to. To remove characters, use `-d`.');
    if (p2.at(-1).kind === 'class') throw new TrError('Set 2 is too short and ends with a class, so tr can’t tell which character to repeat.');
    plan.last = b2.at(-1);
    plan.extended = chosen.length - b2.length;
    while (b2.length < chosen.length) b2.push(plan.last);
  }
  if (c && p1.some((p) => p.kind === 'class') && !(b2.length === chosen.length && b2.every((b) => b === b2[0]))) {
    throw new TrError('With `-c` and a class in set 1, set 2 has to be one single character.');
  }
  plan.ignored = Math.max(0, b2.length - chosen.length);
  chosen.forEach((b, i) => i < b2.length && plan.map.set(b, b2[i]));
  if (s) plan.squeeze = new Set(b2);
  return plan;
}

/** Runs a plan over text and returns the bytes that come out. */
export function applyTr(plan, text) {
  const out = [];
  let last = -1;
  for (const b of encoder.encode(text)) {
    if (plan.remove.has(b)) continue;
    const to = plan.map.get(b) ?? b;
    if (to === last && plan.squeeze.has(to)) continue;
    out.push(to);
    last = to;
  }
  return Uint8Array.from(out);
}

const NAMES = { 0: 'null', 9: 'tab', 10: 'line break', 13: 'return', 32: 'space' };
export const charName = (b) => NAMES[b] ?? (b > 32 && b < 127 ? String.fromCharCode(b) : `\\${b.toString(8).padStart(3, '0')}`);

/** 'it’s' with straight quotes, safe for the shell. */
export const quote = (s) => `'${s.replaceAll("'", "'\\''")}'`;

const octal = (s) => [...encoder.encode(s)].map((b) => (b > 126 ? `\\${b.toString(8)}` : String.fromCharCode(b))).join('');

/** The part that feeds tr. `ascii` writes accents as escapes: the sandbox's serial line only takes ASCII. */
function feed(text, ascii) {
  const odd = ascii && /[^\x00-\x7e]/.test(text);
  if (/\t/.test(text) || odd) {
    // A typed tab would trigger the shell's completion.
    const f = text.replaceAll('\\', '\\\\').replaceAll('%', '%%').replaceAll('\t', '\\t').replaceAll('\n', '\\n');
    return `printf -- ${quote(`${ascii ? octal(f) : f}\\n`)}`;
  }
  if (text.includes('\n') || text.startsWith('-')) return `printf '%s\\n' ${text.split('\n').map(quote).join(' ')}`;
  return `echo ${quote(text)}`;
}

/** The finished command line. */
export function buildTr({ flags, set1, set2, text, file, count }, { ascii = false } = {}) {
  const word = (s) => quote(ascii ? octal(s) : s);
  const letters = ['-c', '-d', '-s', '-t'].filter((f) => flags.includes(f)).map((f) => f[1]).join('');
  const parts = ['tr'];
  if (letters) parts.push(`-${letters}`);
  if (set1.length > 1 && set1.startsWith('-')) parts.push('--');
  parts.push(word(set1));
  const use = set2Use(flags);
  if (use === 'needed' || (use === 'optional' && set2 !== '')) parts.push(word(set2));
  const tr = parts.join(' ');
  return `${file ? `${tr} < ${file}` : `${feed(text, ascii)} | ${tr}`}${count ? ' | wc -c' : ''}`;
}

/** The alphabet starting `n` letters in: 3 → D-ZA-C (and the same in small letters). */
export function rotated(n) {
  const run = (a, b) => (a === b ? String.fromCharCode(a) : `${String.fromCharCode(a)}-${String.fromCharCode(b)}`);
  return [65, 97].map((a) => (n % 26 ? run(a + n, a + 25) + run(a, a + n - 1) : run(a, a + 25))).join('');
}
export const shiftSets = (n, decode) => (decode ? { set1: rotated(n), set2: 'A-Za-z' } : { set1: 'A-Za-z', set2: rotated(n) });

/** One plain sentence saying what the command does. */
export function explain({ flags, set2, count }) {
  const c = flags.includes('-c');
  const which = c ? 'every character that is not in set 1' : 'every character in set 1';
  const d = flags.includes('-d');
  const s = flags.includes('-s');
  let text;
  if (d && c) text = 'Keeps only the characters in set 1 and removes everything else';
  else if (d) text = `Removes ${which}`;
  else if (s && set2 === '') text = `Shortens repeats of ${which} to a single one`;
  else if (c) text = `Swaps ${which} for set 2`;
  else text = 'Swaps each character in set 1 for the one at the same position in set 2';
  if (s && d) text += ', then shortens repeats of the characters in set 2 to one';
  else if (s && set2 !== '') text += ', then shortens repeats of the new characters to one';
  if (count) text += '. `wc -c` counts the characters that come out';
  return `${text}.`;
}

/** Mistakes worth pointing out, most useful first. */
export function trTips(state, plan, input, output) {
  const { flags, set1, set2, count } = state;
  const tips = [];
  const has = (f) => flags.includes(f);
  const words = /^[A-Za-z]{3,}$/;
  if (plan.translating && !has('-c') && words.test(set1) && words.test(set2)) {
    tips.push(`tr swaps single characters, not words: every \`${set1[0]}\` becomes \`${set2[0]}\`, wherever it is. To replace a whole word, use \`sed\`.`);
  }
  const shown = plan.translating || (has('-d') && has('-s')) ? [set1, set2] : [set1];
  if (shown.some((s) => /^\[(?![:=]).*[^:=\]]\]$/.test(s) && !/^\[.\*\d*\]$/.test(s))) {
    tips.push('The square brackets are ordinary characters here, so tr includes them in the set. Write `a-z`, not `[a-z]`.');
  }
  const regex = shown.map((s) => /(?<!\\)(?:\\\\)*\\([swdSWD])/.exec(s)?.[1]).find(Boolean);
  if (regex) tips.push(`tr doesn’t know \`\\${regex}\`: it means the letter ${regex} here. Use a class such as \`[:blank:]\` or \`[:digit:]\`.`);
  if (plan.extended && !has('-c') && plan.extended + 1 < plan.chosen.length) {
    tips.push(`Set 2 is shorter than set 1, so its last character (${charName(plan.last)}) is repeated for the rest.`);
  }
  if (plan.ignored && !has('-c')) tips.push(`Set 2 is longer than set 1, so its last ${plan.ignored === 1 ? 'character is' : `${plan.ignored} characters are`} ignored.`);
  if (has('-t') && !plan.translating) tips.push('`-t` does nothing here: it only matters when tr swaps characters.');
  const odd = /[^\x00-\x7f]/;
  if (odd.test(set1) || (shown.length > 1 && odd.test(set2))) {
    tips.push('Accented letters and emoji are two or more bytes, and tr swaps one byte at a time, so the result can come out garbled. Use `sed` for those.');
  } else if (odd.test(input)) {
    tips.push('Your text has accented letters or emoji. tr sees each one as two or more separate bytes, so ranges and classes such as `[:lower:]` don’t recognise them.');
  }
  const lines = (bytes) => bytes.filter((b) => b === 10).length;
  if (!count && lines(output) < lines(encoder.encode(input))) {
    tips.push(has('-c') ? 'Line breaks aren’t in set 1, so they go too. Add `\\n` to set 1 to keep them.' : 'This also changes the line breaks, so lines run together.');
  }
  if (!count && decoder.decode(output) === input) tips.push('Nothing in the text changes. Check that set 1 holds characters the text has.');
  return tips;
}

/** Everything the page shows for one state of the builder. */
export function runTr(state, input) {
  if (state.set1 === '') return { error: 'Set 1 is empty. Type the characters tr should look for.' };
  if (set2Use(state.flags) === 'needed' && state.set2 === '') {
    return { error: state.flags.includes('-d') ? 'With `-d` and `-s` together, set 2 lists the characters to squeeze.' : 'Set 2 is empty. Type what the characters should become, or switch on `-d` to remove them.' };
  }
  try {
    const plan = planTr(state);
    const bytes = applyTr(plan, input);
    return { plan, output: state.count ? `${bytes.length}\n` : decoder.decode(bytes), tips: trTips(state, plan, input, bytes) };
  } catch (e) {
    if (e instanceof TrError) return { error: e.message };
    throw e;
  }
}

/**
 * What happens to each character, as [byte, result] pairs in set order: a byte,
 * 'removed' or 'squeezed'. With -c the set is almost everything, so only
 * characters the text has are listed.
 */
export function changes(plan, input, complement) {
  const inText = new Set(encoder.encode(input));
  const list = [...new Set(plan.chosen)].filter((b) => !complement || inText.has(b));
  const rows = list.map((b) => {
    if (plan.remove.has(b)) return [b, 'removed'];
    if (plan.map.has(b)) return [b, plan.map.get(b)];
    return [b, plan.squeeze.has(b) ? 'squeezed' : b];
  });
  return rows.filter(([b, to]) => b !== to).map(([b, to]) => ({ from: b, to, used: inText.has(b) }));
}

/** Quick picks. Each one fills in the whole builder. */
export const GOALS = [
  { id: 'upper', label: 'Make it uppercase', set1: '[:lower:]', set2: '[:upper:]', text: 'Backup finished on Server01' },
  { id: 'lower', label: 'Make it lowercase', set1: '[:upper:]', set2: '[:lower:]', text: 'Diana, BOB and gRaCe' },
  { id: 'swap', label: 'Swap upper and lower', set1: '[:lower:][:upper:]', set2: '[:upper:][:lower:]', text: 'cAPS lOCK WAS ON' },
  { id: 'mask', label: 'Hide the numbers', set1: '0-9', set2: '#', text: 'Call 555-0142 before 17:30' },
  { id: 'words', label: 'One word per line', set1: ' ', set2: '\\n', text: 'ssh ftp http smb' },
  { id: 'spaces', label: 'Tidy up extra spaces', flags: ['-s'], set1: ' ', set2: '', text: 'too    many      spaces' },
  { id: 'tabs', label: 'Turn tabs into spaces', set1: '\\t', set2: ' ', text: 'name\tport\nssh\t22' },
  { id: 'filename', label: 'Make a safe file name', flags: ['-c', '-s'], set1: '[:alnum:].\\n', set2: '_', text: 'Q3 report (final) & notes.txt' },
  { id: 'punct', label: 'Remove punctuation', flags: ['-d'], set1: '[:punct:]', set2: '', text: 'Wait... what?! "Done," she said.' },
  { id: 'digits', label: 'Keep only the numbers', flags: ['-c', '-d'], set1: '0-9\\n', set2: '', text: 'Ticket 4821, room 17' },
  { id: 'count', label: 'Count a character', flags: ['-c', '-d'], set1: 'e', set2: '', count: true, text: 'every green tree here' },
  { id: 'shift', label: 'Shift the alphabet', shift: { n: 3, decode: false }, ...shiftSets(3, false), text: 'Meet at the server room' },
].map((g) => ({ flags: [], count: false, shift: null, ...g }));
