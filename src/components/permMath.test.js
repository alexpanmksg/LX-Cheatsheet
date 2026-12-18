import { describe, expect, it } from 'vitest';
import { fromOctal, fromString, sum, toOctal, toString } from './permMath.js';

// The worked conversions from the Permissions module book.
const BOOK = [
  ['-rw--w---x', '621'],
  ['-rwxr-----', '740'],
  ['-rwxr-xr-x', '755'],
  ['-rwx--x--x', '711'],
  ['-r-xr-xr-x', '555'],
  ['-rwxrwxr-x', '775'],
  ['-rw-r-----', '640'],
  ['-rw-r--r--', '644'],
  ['-rwxrwxrwx', '777'],
];

describe('permission calculator maths', () => {
  it.each(BOOK)('%s ↔ %s', (letters, octal) => {
    expect(toOctal(fromString(letters))).toBe(octal);
    expect(toString(fromOctal(octal))).toBe(letters);
  });

  it('ignores the leading d: drwxr-xr-x is 755', () => {
    expect(toOctal(fromString('drwxr-xr-x'))).toBe('755');
    expect(toString(0o755, 'd')).toBe('drwxr-xr-x');
  });

  it('maps every digit to its letters', () => {
    const triads = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
    triads.forEach((t, d) => expect(toString(fromOctal(`${d}00`)).slice(1, 4)).toBe(t));
  });

  it('shows special bits as s / t, or S / T when x is off', () => {
    expect(toString(0o1775, 'd')).toBe('drwxrwxr-t');
    expect(toString(0o4750)).toBe('-rwsr-x---');
    expect(toString(0o2755)).toBe('-rwxr-sr-x');
    expect(toString(0o4644)).toBe('-rwSr--r--');
    expect(toString(0o1774, 'd')).toBe('drwxrwxr-T');
    expect(fromString('drwxrwxr-t')).toBe(0o1775);
    expect(fromString('-rwsr-x---')).toBe(0o4750);
    expect(fromString('-rwSr--r--')).toBe(0o4644);
  });

  it('writes 3 digits normally and 4 with a special bit', () => {
    expect(toOctal(0o644)).toBe('644');
    expect(toOctal(0o7)).toBe('007');
    expect(toOctal(0o4750)).toBe('4750');
  });

  it('rejects input that is not a mode', () => {
    expect(fromOctal('8')).toBeNull();
    expect(fromOctal('77777')).toBeNull();
    expect(fromOctal('')).toBeNull();
    expect(fromString('rwxr-xr')).toBeNull();
    expect(fromString('-rwqr-xr-x')).toBeNull();
  });

  it('explains each digit', () => {
    expect(sum(0o750, 'owner')).toBe('4+2+1 = 7');
    expect(sum(0o750, 'group')).toBe('4+0+1 = 5');
    expect(sum(0o750, 'others')).toBe('0+0+0 = 0');
  });
});
