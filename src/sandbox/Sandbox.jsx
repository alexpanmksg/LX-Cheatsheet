import { useCallback, useEffect, useRef, useState } from 'react';
import '@xterm/xterm/css/xterm.css';
import Icon from '../components/Icon.jsx';
import { V86_CONFIG, PROMPT } from './config.js';

const BASE = import.meta.env.BASE_URL;
const RESET_ICON = 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4';
const STOP_ICON = 'M6 6h12v12H6z';
const CLEAR_ICON = 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3';

// Shown in the terminal once the machine is ready (same text as /etc/motd).
const BANNER = [
  '',
  '  \x1b[1mLX Cheatsheet sandbox\x1b[0m: Alpine Linux 3.19 running in your browser.',
  '  You are logged in as \x1b[1mstudent\x1b[0m. Lab passwords: each user’s password is',
  '  their username (student, tc, diana, bob, grace, eve, linuxsec); root is toor.',
  '  Practice files are in ~ and ~/logs. Nothing is saved: Reset or reload',
  '  gives you a fresh machine. The course uses apt (Kali); here it’s apk.',
  '',
].join('\r\n');

// Bit Lab colours for the terminal. Green = sage (prompt), blue = path.
const THEME = {
  background: '#232323',
  foreground: '#ecf1ec',
  cursor: '#c9ddcc',
  cursorAccent: '#232323',
  selectionBackground: 'rgba(201, 221, 204, 0.3)',
  black: '#1d1d1d',
  red: '#ff8a8a',
  green: '#c9ddcc',
  yellow: '#e2c48f',
  blue: '#9cc1e0',
  magenta: '#d7a6d6',
  cyan: '#9fd8d0',
  white: '#d5ddd6',
  brightBlack: '#8d968e',
  brightRed: '#ffb4b4',
  brightGreen: '#e6f0e7',
  brightYellow: '#f0d9a8',
  brightBlue: '#b9d6ee',
  brightMagenta: '#e7c3e6',
  brightCyan: '#c2ebe5',
  brightWhite: '#ffffff',
};

const mb = (n) => (n / 1e6).toFixed(1);

/**
 * The Alpine Linux sandbox: v86 runs a saved, already-booted Alpine 3.19
 * machine in the browser, and xterm.js is its serial console.
 */
export default function Sandbox({ snippet, visible }) {
  const [phase, setPhase] = useState('idle'); // idle | loading | booting | ready | failed
  const [progress, setProgress] = useState(null); // { loaded, total }
  const [error, setError] = useState('');
  const [line, setLine] = useState(''); // phone input row

  const hostRef = useRef(null);
  const term = useRef(null);
  const fit = useRef(null);
  const emu = useRef(null);
  const phaseRef = useRef('idle');
  const pending = useRef(null); // a Try it command waiting for the machine
  const tail = useRef(''); // recent output, to spot the prompt
  const idle = useRef(false); // at the prompt and nothing typed since
  const suppress = useRef(null); // { done } while hidden commands run

  const setPhaseBoth = (p) => {
    phaseRef.current = p;
    setPhase(p);
  };

  // ---------------------------------------------------------------- output
  const onByte = useCallback((byte) => {
    const c = String.fromCharCode(byte);
    tail.current = (tail.current + c).slice(-300);
    const atPrompt = PROMPT.test(tail.current);
    if (suppress.current) {
      if (atPrompt) {
        const { done } = suppress.current;
        suppress.current = null;
        tail.current = '';
        idle.current = true;
        done();
      }
      return;
    }
    if (atPrompt) idle.current = true;
    bytes.current.push(byte);
    if (!flushQueued.current) {
      flushQueued.current = true;
      requestAnimationFrame(flush);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const bytes = useRef([]);
  const flushQueued = useRef(false);
  function flush() {
    flushQueued.current = false;
    if (!bytes.current.length) return;
    term.current?.write(Uint8Array.from(bytes.current));
    bytes.current = [];
  }

  /** Runs a command without showing it or its output (the prompt stays as it was). */
  const hidden = useCallback((cmd) => {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        suppress.current = null;
        resolve();
      }, 5000);
      suppress.current = {
        done: () => {
          clearTimeout(timer);
          resolve();
        },
      };
      tail.current = '';
      emu.current.serial0_send(` ${cmd}\n`);
    });
  }, []);

  const syncSize = useCallback(() => {
    const t = term.current;
    if (!t || phaseRef.current !== 'ready' || !idle.current || suppress.current) return Promise.resolve();
    return hidden(`stty rows ${t.rows} cols ${t.cols}`);
  }, [hidden]);

  // ---------------------------------------------------------------- start
  const start = useCallback(async () => {
    setError('');
    setProgress(null);
    setPhaseBoth('loading');
    try {
      const [{ V86 }, { Terminal }, { FitAddon }, wasm] = await Promise.all([
        import('v86'),
        import('@xterm/xterm'),
        import('@xterm/addon-fit'),
        import('v86/build/v86.wasm?url'),
      ]);

      if (!term.current) {
        const t = new Terminal({
          theme: THEME,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 14,
          lineHeight: 1.2,
          cursorBlink: true,
          scrollback: 5000,
          convertEol: false,
        });
        const f = new FitAddon();
        t.loadAddon(f);
        t.open(hostRef.current);
        f.fit();
        t.onData((data) => {
          idle.current = false;
          if (phaseRef.current === 'ready') emu.current?.serial0_send(data);
        });
        term.current = t;
        fit.current = f;
      }
      term.current.reset();

      const e = new V86({
        ...V86_CONFIG,
        wasm_path: wasm.default,
        bios: { url: `${BASE}v86/seabios.bin` },
        vga_bios: { url: `${BASE}v86/vgabios.bin` },
        filesystem: { baseurl: `${BASE}alpine/flat/`, basefs: `${BASE}alpine/fs.json` },
        initial_state: { url: `${BASE}alpine/state.bin.zst` },
        preserve_mac_from_state_image: true,
        autostart: true,
        // v86's own mouse and keyboard handlers listen on the whole page and
        // cancel wheel, touch, arrow and Space events, so nothing scrolls.
        // Input goes through xterm.js to the serial console instead.
        disable_mouse: true,
        disable_keyboard: true,
      });
      emu.current = e;

      e.add_listener('download-progress', (p) => {
        if (/state/.test(p.file_name) && p.lengthComputable) setProgress({ loaded: p.loaded, total: p.total });
      });
      e.add_listener('download-error', () => {
        setError('The Linux image did not download. Check your connection and press Reset.');
        setPhaseBoth('failed');
      });
      e.add_listener('serial0-output-byte', onByte);
      e.add_listener('emulator-started', async () => {
        if (phaseRef.current !== 'loading') return;
        setPhaseBoth('booting');
        // The snapshot was saved at a clean prompt. Size the terminal to fit
        // (quietly), then show the welcome text and a fresh prompt.
        idle.current = true;
        await hidden(`stty rows ${term.current.rows} cols ${term.current.cols}`);
        term.current.reset();
        term.current.write(BANNER);
        e.serial0_send('\n');
        setPhaseBoth('ready');
        if (pending.current) {
          const cmd = pending.current;
          pending.current = null;
          setTimeout(() => runCommand(cmd), 300);
        }
      });
    } catch (err) {
      setError(`The sandbox failed to start: ${err.message}`);
      setPhaseBoth('failed');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onByte, hidden]);

  // Start the first time the Sandbox tab is shown.
  useEffect(() => {
    if (visible && phaseRef.current === 'idle') start();
    if (visible) {
      requestAnimationFrame(() => {
        fit.current?.fit();
        syncSize();
        term.current?.focus();
      });
    }
  }, [visible, start, syncSize]);

  // Keep the terminal the size of its box; tell Linux when idle at the prompt.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let timer;
    const ro = new ResizeObserver(() => {
      if (!fit.current || host.offsetParent === null) return;
      fit.current.fit();
      clearTimeout(timer);
      timer = setTimeout(syncSize, 300);
    });
    ro.observe(host);
    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, [syncSize]);

  useEffect(
    () => () => {
      emu.current?.destroy();
      term.current?.dispose();
    },
    [],
  );

  // ---------------------------------------------------------------- input
  function send(data) {
    if (phaseRef.current !== 'ready') return;
    idle.current = false;
    emu.current.serial0_send(data);
    term.current?.focus();
  }

  /** Types a command at the prompt and presses Enter. */
  function runCommand(cmd) {
    // Ctrl+U clears anything half-typed on the line first.
    send(`\x15${cmd.replace(/\r?\n/g, '\n')}\n`);
    term.current?.scrollToBottom();
  }

  // A "Try it" button: run the example (after start-up if needed).
  const lastSnippet = useRef(null);
  useEffect(() => {
    if (!snippet || snippet.key === lastSnippet.current) return;
    lastSnippet.current = snippet.key;
    const cmd = snippet.cwd ? `cd ${snippet.cwd} && ${snippet.code}` : snippet.code;
    if (phaseRef.current === 'ready') setTimeout(() => runCommand(cmd), 50);
    else pending.current = cmd;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snippet]);

  async function reset() {
    pending.current = null;
    suppress.current = null;
    const old = emu.current;
    emu.current = null;
    setPhaseBoth('idle');
    if (old) await old.destroy();
    start();
  }

  function submitLine(ev) {
    ev.preventDefault();
    if (!line.trim()) return;
    runCommand(line);
    setLine('');
  }

  const ready = phase === 'ready';
  let status = 'Starts when you open this tab';
  if (phase === 'loading')
    status = progress ? `Downloading Linux ${mb(progress.loaded)} / ${mb(progress.total)} MB` : 'Downloading Linux…';
  else if (phase === 'booting') status = 'Starting Alpine…';
  else if (phase === 'ready') status = 'Alpine Linux 3.19 ready';
  else if (phase === 'failed') status = 'Stopped';
  const pct = progress?.total ? Math.min(100, Math.round((progress.loaded / progress.total) * 100)) : null;

  return (
    <div className="sbx">
      <div className="pg-actions">
        <button type="button" className="run" onClick={reset} disabled={phase === 'loading' || phase === 'booting'}>
          <Icon path={RESET_ICON} size={14} />
          Reset
        </button>
        <button type="button" className="pill" onClick={() => send('\x03')} disabled={!ready} title="Stop the running command">
          <Icon path={STOP_ICON} size={12} /> Ctrl + C
        </button>
        <button type="button" className="pill" onClick={() => send('\x0c')} disabled={!ready} title="Clear the screen">
          <Icon path={CLEAR_ICON} size={12} /> Clear
        </button>
        <span className={`pg-status${ready ? '' : ' busy'}`} role="status">
          {status}
        </span>
      </div>

      <div className="sbx-screen">
        <div className="sbx-term" ref={hostRef} />
        {!ready && (
          <div className="sbx-overlay">
            {phase === 'failed' ? (
              <p className="error" role="alert">
                {error}
              </p>
            ) : (
              <>
                <strong>{phase === 'booting' ? 'Starting Alpine Linux 3.19…' : 'Downloading Alpine Linux 3.19…'}</strong>
                <div className="sbx-bar" aria-hidden="true">
                  <span style={{ width: `${pct ?? 8}%` }} className={pct === null ? 'indeterminate' : ''} />
                </div>
                <span>
                  The whole machine runs in this tab. The first visit downloads about{' '}
                  {progress ? `${mb(progress.total)} MB` : 'a few dozen MB'}; after that it’s cached.
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Phones: typing straight into the terminal is unreliable, so offer a line editor. */}
      <form className="sbx-line" onSubmit={submitLine}>
        <span className="sbx-line-prompt mono" aria-hidden="true">
          $
        </span>
        <input
          className="mono"
          value={line}
          onChange={(e) => setLine(e.target.value)}
          placeholder="Type a command"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          aria-label="Command"
          disabled={!ready}
        />
        <button type="submit" className="run" disabled={!ready}>
          Run
        </button>
        <div className="sbx-keys">
          <button type="button" className="pill" onClick={() => send('\t')} disabled={!ready}>
            Tab
          </button>
          <button type="button" className="pill" onClick={() => send('\x1b[A')} disabled={!ready} aria-label="Previous command">
            ↑
          </button>
          <button type="button" className="pill" onClick={() => send('q')} disabled={!ready} title="Quit man, less or cmatrix">
            q
          </button>
        </div>
      </form>

      <p className="pg-hint">
        Click the terminal and type. <span className="kbd">Ctrl + C</span> stops a command, <span className="kbd">q</span> quits
        man and less. Lab passwords are each user’s own name (root: toor). Reset gives you a fresh machine.
      </p>
    </div>
  );
}
