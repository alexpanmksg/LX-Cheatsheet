// The logic behind the nmap command builder (NmapBuilder.jsx): flags in,
// command out. Kept free of React so it can be unit-tested.
import { FLAG, FLAGS } from './nmapFlags.js';

const PORT_SCANS = FLAGS.filter((f) => f.group === 'scan' && f.id !== '--scanflags').map((f) => f.id);
const HOST_ONLY = ['-sn', '-sL'];

// Pairs nmap refuses (or, for -sO, disables), beyond the one-of-a-set rule.
const CLASHES = [
  [HOST_ONLY, [...PORT_SCANS, '--scanflags', '-p', '-p-', '-F', '--top-ports', '--port-ratio', '--exclude-ports', '-r', '-sV', '-O', '-A']],
  [['-sO'], [...PORT_SCANS.filter((f) => f !== '-sO'), '-F', '-sV', '-O', '-A']],
  [['-F'], ['--top-ports', '--port-ratio']],
  [['-b'], ['-sU', '-sY', '-sZ']],
  [['-sI'], ['--traceroute', '-A']],
  [['--servicedb'], [...HOST_ONLY, '-p', '-p-']], // it switches on -F
  [['-6'], ['-iR', '-b', '-f', '--mtu', '-PP', '-PM']],
  [['-sL'], ['-f', '--mtu']],
  [['-sO'], ['--exclude-ports']],
];

/** Can these two flags be in the same command? */
export function clash(a, b) {
  if (a === b) return false;
  const [x, y] = [FLAG[a], FLAG[b]];
  if (x.alone || y.alone) return true;
  if (x.set && x.set === y.set) return true;
  return CLASHES.some(([l, r]) => (l.includes(a) && r.includes(b)) || (l.includes(b) && r.includes(a)));
}

/** Switches a flag on or off. Turning one on turns off the ones it clashes with. */
export function toggleFlag(on, id) {
  if (on.includes(id)) return { on: on.filter((f) => f !== id), dropped: [] };
  const dropped = on.filter((f) => clash(f, id));
  return { on: [...on.filter((f) => !dropped.includes(f)), id], dropped };
}

/* ---- Values ------------------------------------------------------------- */
const TIME = /^(\d+(?:\.\d+)?)(ms|s|m|h)?$/;
const NEEDS_FILE = 'Type a file name.';

/** Returns what's wrong with a port list, or null if nmap would accept it. */
export function portError(list) {
  const text = list.replace(/\s+/g, '');
  if (!text) return 'Type at least one port, such as 22 or 1-1000.';
  for (const item of text.split(',')) {
    const port = item.replace(/^[TUSP]:/, '');
    if (/^[a-z][a-z0-9*?-]*$/i.test(port)) continue; // a service name, such as http*
    const m = /^(\d*)(-?)(\d*)$/.exec(port);
    if (!m || (!m[1] && !m[3])) return 'Use numbers, commas and ranges, such as 22,80,8000-8100.';
    const from = Number(m[1] || 1);
    const to = Number(m[2] ? m[3] || 65535 : m[1]);
    if (from < 1 || from > 65535 || to < 1 || to > 65535) return 'Ports run from 1 to 65535.';
    if (from > to) return `Write the range the other way round: ${to}-${from}.`;
  }
  return null;
}

const pattern = (re, message) => (v) => (re.test(v) ? null : message);

/** One checker per field type: returns a message, or null when the value is fine. */
export const FIELD_TYPES = {
  ports: portError,
  int: (v, f) => {
    const min = f.min ?? 1;
    const max = f.max ?? Infinity;
    if (!/^\d+$/.test(v) || Number(v) < min || Number(v) > max) {
      return max === Infinity ? `Type a whole number, ${min} or more.` : `Type a whole number from ${min} to ${max}.`;
    }
    return f.multiple && (Number(v) === 0 || Number(v) % f.multiple) ? `Type a multiple of ${f.multiple}.` : null;
  },
  number: (v) => (/^\d+(\.\d+)?$/.test(v) && Number(v) > 0 ? null : 'Type a number above 0.'),
  ratio: (v) => (/^(0?\.\d+|0|1(\.0+)?)$/.test(v) && Number(v) < 1 ? null : 'Type a number from 0 up to, but not including, 1.'),
  time: pattern(TIME, 'Type a time, such as 500ms, 30s, 5m or 1h.'),
  file: (v) => (!v ? NEEDS_FILE : v.startsWith('-') && v !== '-' ? 'A file name can’t start with a dash here.' : null),
  path: pattern(/^\/./, 'Type the full path, starting with /.'),
  host: pattern(/^[A-Za-z0-9][A-Za-z0-9.:-]*$/, 'Type a name or an IP address.'),
  list: pattern(/^[A-Za-z0-9][A-Za-z0-9.:/*-]*(,[A-Za-z0-9][A-Za-z0-9.:/*-]*)*$/, 'Separate the entries with commas, no spaces.'),
  word: pattern(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/, 'Type one word, with no spaces.'),
  flags: pattern(/^((URG|ACK|PSH|RST|SYN|FIN|ECE|CWR)+|\d{1,3})$/i, 'Run flag names together, such as SYNFIN.'),
  hex: pattern(/^(0x)?([0-9a-f]{2})+$/i, 'Type pairs of hex digits, such as 0xdeadbeef.'),
  text: (v) => (v ? null : 'Type a value.'),
  choice: (v, f) => (f.choices.some(([c]) => c === v) ? null : 'Pick one.'),
};

export const valueOf = (f, values) => (values[f.id] ?? f.value ?? '').trim();

export function fieldError(f, values) {
  if (!f.field) return null;
  const v = valueOf(f, values);
  return !v && f.optional ? null : FIELD_TYPES[f.field](v, f);
}

/** Quotes a value for the shell when it holds anything the shell would act on. */
export const quote = (v) => (/^[A-Za-z0-9_.,:/@%+=-]+$/.test(v) ? v : `'${v.replace(/'/g, `'\\''`)}'`);

/** A flag with its value, as typed in the terminal. */
export function flagText(f, values) {
  if (!f.field) return f.id;
  const v = valueOf(f, values);
  if (f.repeat) return `-${f.id[1].repeat(Number(v))}`;
  if (!v) return f.id;
  return f.id + (f.join ?? ' ') + quote(f.field === 'ports' ? v.replace(/\s+/g, '') : v);
}

/* ---- Target ------------------------------------------------------------- */
const words = (target) => target.trim().split(/\s+/).filter(Boolean);

/** Returns what's wrong with the target box, or null. */
export function targetError(target, on = []) {
  const list = words(target);
  if (!list.length) return on.includes('-iL') || on.includes('-iR') ? null : 'Type a target: a name, an IP address or a range.';
  for (const w of list) {
    if (/^https?:/i.test(w)) return 'Leave out http:// and the path: nmap scans a machine, not a web page.';
    if (/^[0-9a-f]*:[0-9a-f:.]*(\/\d{1,3})?$/i.test(w)) {
      if (!on.includes('-6')) return 'That’s an IPv6 address. Switch on -6 to scan it.';
      continue;
    }
    if (!/^[A-Za-z0-9*][A-Za-z0-9.,*-]*(\/\d{1,3})?$/.test(w)) return 'Use a name, an IP address or a range, such as 192.168.1.0/24.';
    const prefix = /\/(\d+)$/.exec(w);
    if (prefix && Number(prefix[1]) > (on.includes('-6') ? 128 : 32)) return 'The number after / is too big.';
  }
  return null;
}

/** True when the target is this machine, the only one the sandbox can scan. */
export const isLocal = (target) => words(target).every((w) => /^(localhost|127(\.\d{1,3}){3}|::1)$/i.test(w));

/* ---- Advice ------------------------------------------------------------- */
const seconds = (v) => {
  const m = TIME.exec(v);
  return m ? Number(m[1]) * { ms: 0.001, s: 1, m: 60, h: 3600 }[m[2] ?? 's'] : NaN;
};
const LIMITS = ['rate', 'hostgroup', 'parallelism', 'rtt-timeout'];
const COVERED_BY_A = ['-O', '-sV', '-sC', '--traceroute'];

/** Things nmap accepts but that won't do what you'd expect: { flag: message }. */
export function flagTips(on) {
  const tips = {};
  const list = (ids) => ids.join(' or ');
  for (const id of on) {
    const f = FLAG[id];
    if (f.needs && !f.needs.some((n) => on.includes(n))) tips[id] = `Only works together with ${list(f.needs)}.`;
    else if (f.raw && on.includes('-sT')) tips[id] = 'Ignored by a connect scan. Use -sS instead of -sT.';
    else if (f.root && on.includes('--unprivileged')) tips[id] = 'Won’t work with --unprivileged.';
    else if (COVERED_BY_A.includes(id) && on.includes('-A')) tips[id] = 'Already part of -A.';
    else if (id === '-p' && on.includes('-sO')) tips[id] = 'With -sO these are protocol numbers, 0 to 255.';
    else if (id === '-D' && on.includes('-6')) tips[id] = 'RND only makes IPv4 addresses. With -6, list IPv6 ones yourself.';
    else if (f.warn) tips[id] = f.warn;
  }
  return tips;
}

/** A minimum set above its maximum makes nmap quit. */
function limitError(on, values) {
  for (const name of LIMITS) {
    const [lo, hi] = [FLAG[`--min-${name}`], FLAG[`--max-${name}`]];
    if (!on.includes(lo.id) || !on.includes(hi.id)) continue;
    if (seconds(valueOf(lo, values)) > seconds(valueOf(hi, values))) return `${lo.id} can’t be higher than ${hi.id}.`;
  }
  return null;
}

/* ---- The command -------------------------------------------------------- */
/** Builds { command, error, rootFlags, noTarget }. */
export function buildNmap({ on, values }, target) {
  const flags = FLAGS.filter((f) => on.includes(f.id)); // always in catalogue order
  const noTarget = flags.some((f) => f.alone);
  const rootFlags = flags.filter((f) => f.root).map((f) => f.id);
  const bad = flags.find((f) => fieldError(f, values));
  const error =
    (bad && `${bad.id}: ${fieldError(bad, values)}`) || limitError(on, values) || (noTarget ? null : targetError(target, on));
  const command = [
    ...(rootFlags.length ? ['sudo'] : []),
    'nmap',
    ...flags.map((f) => flagText(f, values)),
    ...(noTarget ? [] : words(target).map(quote)),
  ].join(' ');
  return { command, error: error || null, rootFlags, noTarget };
}
