import { describe, expect, it } from 'vitest';
import { buildNmap, clash, FIELD_TYPES, fieldError, flagTips, isLocal, portError, quote, targetError, toggleFlag } from './nmapCommand.js';
import { FLAG, FLAGS, GOALS } from './nmapFlags.js';

const cmd = (on, values = {}, target = '10.0.0.5') => buildNmap({ on, values }, target).command;
const turnOn = (...ids) => ids.reduce((on, id) => toggleFlag(on, id).on, []);

describe('nmap flag catalogue', () => {
  it('has unique flags, each with a meaning and a value that passes its own check', () => {
    expect(new Set(FLAGS.map((f) => f.id)).size).toBe(FLAGS.length);
    for (const f of FLAGS) {
      expect(f.text, f.id).toBeTruthy();
      if (f.field) expect(FIELD_TYPES, f.id).toHaveProperty(f.field);
      expect(fieldError(f, {}), f.id).toBe(null);
      for (const n of f.needs ?? []) expect(FLAG, `${f.id} needs ${n}`).toHaveProperty([n]);
    }
    for (const [id] of GOALS) expect(FLAG).toHaveProperty([id]);
  });
});

describe('nmap command builder', () => {
  it('combines flags in a steady order, whichever was picked first', () => {
    const on = turnOn('-oN', '-T', '-sV', '-p', '-sS');
    expect(cmd(on)).toBe('sudo nmap -sS -p 22,80,443 -sV -T4 -oN scan.txt 10.0.0.5');
    expect(cmd([])).toBe('nmap 10.0.0.5');
  });

  it('writes values the way nmap reads them', () => {
    expect(cmd(['-PS', '-v'], { '-PS': '22, 80', '-v': '2' })).toBe('nmap -PS22,80 -vv 10.0.0.5');
    expect(cmd(['-PS'], { '-PS': '' })).toBe('nmap -PS 10.0.0.5');
    expect(cmd(['--script'], { '--script': 'http-* and not brute' })).toBe("nmap --script 'http-* and not brute' 10.0.0.5");
    expect(quote("it's; rm")).toBe("'it'\\''s; rm'");
  });

  it('switches off what clashes and says so', () => {
    expect(toggleFlag(['-sS', '-sU', '-sV'], '-sT')).toEqual({ on: ['-sU', '-sV', '-sT'], dropped: ['-sS'] });
    expect(toggleFlag(['-p', '-sV', '-n'], '-sn')).toEqual({ on: ['-n', '-sn'], dropped: ['-p', '-sV'] });
    expect(toggleFlag(['-sn'], '-sn')).toEqual({ on: [], dropped: [] });
    expect(clash('--top-ports', '-p')).toBe(false);
    expect(clash('-F', '-p')).toBe(true);
    expect(clash('-sS', '-sU')).toBe(false);
  });

  it('leaves the target out when nmap doesn’t scan', () => {
    expect(cmd(turnOn('-sV', '--script-help'))).toBe('nmap --script-help http-title');
    expect(cmd(['-iL'], {}, '')).toBe('nmap -iL targets.txt');
    expect(buildNmap({ on: ['-iL'], values: {} }, '').error).toBe(null);
  });

  it('reports bad values and advises on odd combinations', () => {
    expect(buildNmap({ on: ['--mtu'], values: { '--mtu': '25' } }, 'localhost').error).toMatch(/multiple of 8/);
    expect(buildNmap({ on: ['--min-rate', '--max-rate'], values: { '--min-rate': '5000' } }, 'localhost').error).toMatch(/--min-rate/);
    expect(flagTips(['--version-light'])['--version-light']).toMatch(/-sV/);
    expect(flagTips(['-sT', '--ttl'])['--ttl']).toMatch(/connect scan/);
    expect(flagTips(['-sV', '--version-light'])).toEqual({});
  });

  it('checks ports and targets', () => {
    for (const ok of ['22', '22,80', '1-1000', '22, 80', 'U:53,T:21-25', '60000-', '-100', 'ssh', 'http*']) expect(portError(ok), ok).toBe(null);
    for (const bad of ['', '0', '65536', '90-80', '22,', '-', '22;id']) expect(portError(bad), bad).toBeTruthy();
    for (const ok of ['localhost', '192.168.1.0/24', '10.0.0-5.1-254', '192.168.1.*', 'a.example b.example']) expect(targetError(ok), ok).toBe(null);
    for (const bad of ['', 'http://a.example/', '10.0.0.0/33', '-oN x', 'x; ls', '$(id)', '::1']) expect(targetError(bad), bad).toBeTruthy();
    expect(targetError('::1', ['-6'])).toBe(null);
  });

  it('knows which targets the sandbox can scan', () => {
    expect(isLocal('localhost 127.0.0.1')).toBe(true);
    expect(isLocal('localhost 10.0.0.5')).toBe(false);
  });
});
