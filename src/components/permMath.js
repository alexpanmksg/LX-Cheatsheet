// Permission arithmetic for the calculator (PermCalc.jsx). A mode is a number
// 0–0o7777: special bits (SUID 4, SGID 2, sticky 1) in the fourth octal digit,
// then owner, group and others, each r=4 w=2 x=1.

export const CLASSES = ['owner', 'group', 'others'];
export const LETTERS = ['r', 'w', 'x'];
export const SPECIALS = [
  { key: 'suid', label: 'SUID', value: 0o4000 },
  { key: 'sgid', label: 'SGID', value: 0o2000 },
  { key: 'sticky', label: 'Sticky', value: 0o1000 },
];

/** The bit for one class and letter: bit('owner', 'r') = 0o400. */
export function bit(cls, letter) {
  return (4 >> LETTERS.indexOf(letter)) << (3 * (2 - CLASSES.indexOf(cls)));
}

/** One class's digit, 0–7. */
export function digit(mode, cls) {
  return (mode >> (3 * (2 - CLASSES.indexOf(cls)))) & 7;
}

/** 0o755 → '755'; with special bits, four digits: 0o4750 → '4750'. */
export function toOctal(mode) {
  return mode.toString(8).padStart(mode > 0o777 ? 4 : 3, '0');
}

/** '755' or '4750' → number; anything else → null. */
export function fromOctal(text) {
  const t = String(text).trim();
  return /^[0-7]{1,4}$/.test(t) ? parseInt(t, 8) : null;
}

/**
 * The ls -l string: toString(0o755) = '-rwxr-xr-x', toString(0o1775, 'd') =
 * 'drwxrwxr-t'. A special bit shows as s/t over x, or S/T when x is off.
 */
export function toString(mode, type = '-') {
  let s = type;
  for (const cls of CLASSES) {
    for (const l of LETTERS) s += mode & bit(cls, l) ? l : '-';
  }
  const chars = s.split('');
  const special = (on, pos, letter) => {
    if (!on) return;
    chars[pos] = chars[pos] === 'x' ? letter : letter.toUpperCase();
  };
  special(mode & 0o4000, 3, 's');
  special(mode & 0o2000, 6, 's');
  special(mode & 0o1000, 9, 't');
  return chars.join('');
}

/** '-rwxr-xr-x' (or the nine letters alone) → 0o755; null if it isn't a mode string. */
export function fromString(text) {
  let t = String(text).trim();
  if (t.length === 10) t = t.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) return null;
  let mode = 0;
  t.split('').forEach((c, i) => {
    const cls = CLASSES[Math.floor(i / 3)];
    const l = LETTERS[i % 3];
    if (c === l || c === 's' || c === 't') mode |= bit(cls, l);
  });
  if (/[sS]/.test(t[2])) mode |= 0o4000;
  if (/[sS]/.test(t[5])) mode |= 0o2000;
  if (/[tT]/.test(t[8])) mode |= 0o1000;
  return mode;
}

/** How a class's digit is made: 'r-x' → '4+0+1 = 5'. */
export function sum(mode, cls) {
  const parts = LETTERS.map((l) => (mode & bit(cls, l) ? 4 >> LETTERS.indexOf(l) : 0));
  return `${parts.join('+')} = ${digit(mode, cls)}`;
}
