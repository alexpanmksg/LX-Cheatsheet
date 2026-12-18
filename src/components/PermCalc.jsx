import { useState } from 'react';
import Icon from './Icon.jsx';
import { CLASSES, LETTERS, SPECIALS, bit, digit, sum, toOctal, fromOctal, toString } from './permMath.js';

const PLAY = 'M6 4l14 8-14 8V4Z';
const NAMES = { r: 'read', w: 'write', x: 'execute' };

/**
 * Permission calculator: toggle the nine r/w/x switches (and the special bits),
 * or type a number, and see the ls -l string and the chmod command.
 */
export default function PermCalc({ onTry }) {
  const [mode, setMode] = useState(0o755);
  const [isDir, setIsDir] = useState(false);
  // What's in the number box. Kept separately so a half-typed number isn't overwritten.
  const [typed, setTyped] = useState('755');

  const update = (m) => {
    setMode(m);
    setTyped(toOctal(m));
  };
  const octal = toOctal(mode);
  const letters = toString(mode, isDir ? 'd' : '-');
  const target = isDir ? 'calcdir' : 'calc.txt';

  function tryIt() {
    const make = isDir ? `rm -rf ${target}; mkdir ${target}` : `rm -f ${target}; touch ${target}`;
    onTry({ title: 'Permission calculator', code: `${make}\nchmod ${octal} ${target}\nstat -c '%A %a %n' ${target}`, cwd: '~/perms' });
  }

  return (
    <div className="calc">
      <div className="calc-top">
        <div className="pill-group" role="group" aria-label="File or folder">
          <button type="button" className={`pill${isDir ? '' : ' on'}`} aria-pressed={!isDir} onClick={() => setIsDir(false)}>
            File
          </button>
          <button type="button" className={`pill${isDir ? ' on' : ''}`} aria-pressed={isDir} onClick={() => setIsDir(true)}>
            Folder
          </button>
        </div>
        <label className="calc-octal">
          <span className="lbl">Number</span>
          <input
            className="inp"
            inputMode="numeric"
            maxLength={4}
            value={typed}
            aria-describedby="calc-octal-help"
            onChange={(e) => {
              setTyped(e.target.value);
              const m = fromOctal(e.target.value);
              if (m !== null) setMode(m);
            }}
            onBlur={() => setTyped(octal)}
          />
          <span className="calc-help" id="calc-octal-help">
            3 digits, or 4 with a special bit in front
          </span>
        </label>
      </div>

      <div className="calc-grid" role="group" aria-label="Permission switches">
        <span />
        {LETTERS.map((l) => (
          <span className="calc-head" key={l}>
            {l} <span className="calc-weight">{4 >> LETTERS.indexOf(l)}</span>
          </span>
        ))}
        <span className="calc-head">digit</span>
        {CLASSES.map((cls) => (
          <div className="calc-row" key={cls}>
            <span className="calc-class">{cls}</span>
            {LETTERS.map((l) => {
              const on = Boolean(mode & bit(cls, l));
              return (
                <button
                  type="button"
                  key={l}
                  className={`pill calc-bit${on ? ' on' : ''}`}
                  aria-pressed={on}
                  aria-label={`${cls} ${NAMES[l]}`}
                  onClick={() => update(mode ^ bit(cls, l))}
                >
                  {on ? l : '-'}
                </button>
              );
            })}
            <span className="calc-digit mono" title={sum(mode, cls)}>
              {digit(mode, cls)}
            </span>
          </div>
        ))}
      </div>

      <div className="pill-group calc-special" role="group" aria-label="Special bits">
        {SPECIALS.map((s) => {
          const on = Boolean(mode & s.value);
          return (
            <button
              type="button"
              key={s.key}
              className={`pill${on ? ' on' : ''}`}
              aria-pressed={on}
              onClick={() => update(mode ^ s.value)}
            >
              {s.label} <span className="calc-weight">{s.value >> 9}</span>
            </button>
          );
        })}
      </div>

      <div className="output calc-result" aria-live="polite">
        <span className="k">Result</span>
        <pre>
          {letters}
          {'\n'}
          {`chmod ${octal} ${isDir ? 'dir' : 'file'}`}
        </pre>
        <span className="calc-sums mono">{CLASSES.map((c) => `${c} ${sum(mode, c)}`).join('  ·  ')}</span>
      </div>

      <div className="calc-actions">
        <button type="button" className="try" onClick={tryIt} aria-label={`Run chmod ${octal} on a practice ${isDir ? 'folder' : 'file'} in the sandbox`}>
          <Icon path={PLAY} size={12} />
          Try it
        </button>
      </div>
    </div>
  );
}
