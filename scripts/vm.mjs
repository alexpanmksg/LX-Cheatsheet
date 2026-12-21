// Runs the sandbox headless in Node: restores public/alpine/state.bin.zst in
// v86 (the same machine the website runs) and types commands into its serial
// console. Used by check-snippets.mjs.
import path from 'node:path';
import url from 'node:url';
import { V86 } from 'v86';
import { V86_CONFIG } from '../src/sandbox/config.js';

const ROOT = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..');

const ANSI = /\x1b\[[0-9;?]*[A-Za-z]|\x1b[()][A-Z0-9]|\x1b[=>]/g;
const ANY_PROMPT = /(^|\n)[^\n]*@alpine:[^\n]*[$#] $/;
// sudo, su / login, ssh ("bob@localhost's password: ") and smbclient prompts.
const PASSWORD = /(\[sudo\] password for \w+: |Password: |\S+@\S+'s password: |Password for \[[^\]]*\]: )$/;

export async function bootVM() {
  const emulator = new V86({
    ...V86_CONFIG,
    wasm_path: path.join(ROOT, 'node_modules/v86/build/v86.wasm'),
    bios: { url: path.join(ROOT, 'public/v86/seabios.bin') },
    vga_bios: { url: path.join(ROOT, 'public/v86/vgabios.bin') },
    filesystem: {
      baseurl: path.join(ROOT, 'public/alpine/flat'),
      basefs: path.join(ROOT, 'public/alpine/fs.json'),
    },
    initial_state: { url: path.join(ROOT, 'public/alpine/state.bin.zst') },
    preserve_mac_from_state_image: true,
    autostart: true,
  });

  let buf = '';
  let waiter = null;
  const utf8 = new TextDecoder();
  emulator.add_listener('serial0-output-byte', (b) => {
    buf += utf8.decode(Uint8Array.of(b), { stream: true });
    waiter?.();
  });
  await new Promise((resolve) => emulator.add_listener('emulator-started', resolve));

  const send = (s) => emulator.serial0_send(s);

  /** Waits until `test(buf)` is true or the timeout passes. */
  function waitFor(test, ms) {
    return new Promise((resolve) => {
      const done = (ok) => {
        clearTimeout(timer);
        waiter = null;
        resolve(ok);
      };
      const timer = setTimeout(() => done(false), ms);
      waiter = () => test(buf) && done(true);
      waiter();
    });
  }

  // Wide terminal so nothing wraps; plain colours are stripped anyway.
  buf = '';
  send(' stty rows 50 cols 110\n');
  await waitFor((b) => ANY_PROMPT.test(b), 15000);

  /**
   * Runs one line and returns what it printed (ANSI codes removed).
   * `passwords` answers sudo / su / ssh password prompts in order (default:
   * student). The array is consumed, so one array can span an example's lines.
   */
  async function runLine(line, { passwords = [], timeout = 30000 } = {}) {
    buf = '';
    const answers = passwords;
    // \036 = record separator: the echoed command shows the escape as text,
    // the output contains the real byte, so the markers can't be confused.
    // All on one line: anything typed ahead would be read by sudo as the password.
    send(` printf '\\036S\\n'; ${line}; printf '\\036E\\n'\n`);
    const start = Date.now();
    for (;;) {
      const ok = await waitFor((b) => {
        const s = b.indexOf('\x1eS');
        if (s < 0) return false;
        const after = b.slice(s);
        return after.includes('\x1eE') || PASSWORD.test(after) || ANY_PROMPT.test(after.replace(ANSI, ''));
      }, Math.max(1000, timeout - (Date.now() - start)));
      if (!ok) return { out: clean(buf), timedOut: true };
      const after = buf.slice(buf.indexOf('\x1eS'));
      if (PASSWORD.test(after) && !after.includes('\x1eE')) {
        // Give the program a moment to turn off echo before typing the password.
        await new Promise((r) => setTimeout(r, 600));
        send(`${answers.length ? answers.shift() : 'student'}\n`);
        // Wait for the prompt text to be followed by something else.
        const len = buf.length;
        await waitFor((b) => b.length > len, 5000);
        continue;
      }
      break;
    }
    // Let the trailing marker / prompt arrive.
    await waitFor((b) => b.slice(b.indexOf('\x1eS')).includes('\x1eE') || ANY_PROMPT.test(b.replace(ANSI, '')), 3000);
    return { out: clean(buf), timedOut: false };
  }

  function clean(raw) {
    let s = raw.slice(Math.max(0, raw.indexOf('\x1eS')));
    s = s.replace(/^\x1eS\r?\n/, '');
    const end = s.indexOf('\x1eE');
    if (end >= 0) s = s.slice(0, end);
    s = s.replace(ANSI, '').replace(/\r\n/g, '\n').replace(/\r/g, '');
    // A command that started a new shell (su) ends at that shell's prompt.
    const lines = s.split('\n');
    if (ANY_PROMPT.test(lines[lines.length - 1])) lines.pop();
    // The echoed second line of our wrapper (" printf ...E") can appear when a
    // program read the terminal; drop it.
    return lines.filter((l) => !l.includes("printf '\\036E")).join('\n').replace(/\n+$/, '');
  }

  return { runLine, send, waitFor, destroy: () => emulator.destroy() };
}
