import { useState } from 'react';
import Icon from './Icon.jsx';
import RichText from './RichText.jsx';
import { GOALS, buildTr, changes, charName, explain, runTr, set2Use, shiftSets } from './trCommand.js';
import readme from '../../sandbox/files/home/readme.txt?raw';
import userInfo from '../../sandbox/files/home/user_info.txt?raw';

const PLAY = 'M6 4l14 8-14 8V4Z';

// The sandbox's own copies, so the preview is what Try it prints.
const FILES = { 'readme.txt': readme, 'user_info.txt': userInfo };

const FLAGS = [
  ['-d', 'Delete the characters in set 1'],
  ['-s', 'Squeeze repeats into one'],
  ['-c', 'Everything except set 1'],
  ['-t', 'Don’t repeat a short set 2'],
];

// [what is added to the set, label]
const PIECES = [
  ['a-z', 'a-z'],
  ['A-Z', 'A-Z'],
  ['0-9', '0-9'],
  [' ', 'space'],
  ['\\n', '\\n line break'],
  ['\\t', '\\t tab'],
  ['[:lower:]', 'lowercase'],
  ['[:upper:]', 'uppercase'],
  ['[:alpha:]', 'letters'],
  ['[:digit:]', 'digits'],
  ['[:alnum:]', 'letters + digits'],
  ['[:punct:]', 'punctuation'],
  ['[:space:]', 'any whitespace'],
];
const SWAP_PIECES = PIECES.filter(([p]) => !p.startsWith('[') || p === '[:lower:]' || p === '[:upper:]');
const MAX_ROWS = 62;

function SetField({ n, value, label, help, pieces, onChange }) {
  return (
    <div className="tr-set">
      <label>
        <span className="lbl">{label}</span>
        <input
          className="inp nmap-inp mono"
          value={value}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby={`tr-set${n}-help`}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <span className="calc-help" id={`tr-set${n}-help`}>
        {help}
      </span>
      <div className="tr-pieces" role="group" aria-label={`Add to set ${n}`}>
        {pieces.map(([piece, name]) => (
          <button type="button" className="tr-piece" key={piece} onClick={() => onChange(value + piece)} aria-label={`Add ${name} to set ${n}`}>
            {name}
          </button>
        ))}
        {value && (
          <button type="button" className="tr-piece" onClick={() => onChange('')} aria-label={`Empty set ${n}`}>
            clear
          </button>
        )}
      </div>
    </div>
  );
}

/** tr command builder: pick a goal or build the sets by hand, and see the result while you type. */
export default function TrBuilder({ onTry }) {
  const [state, setState] = useState(GOALS[0]);
  const [source, setSource] = useState('text');
  const [copied, setCopied] = useState('');
  // Folded where the result sits above the controls, so the text box stays close to it.
  const [wide] = useState(() => window.matchMedia('(min-width: 1200px)').matches);

  const { flags, set1, set2, text, shift, count, id: goal } = state;
  // Any change by hand means the goal no longer describes the command.
  const edit = (change) => setState((s) => ({ ...s, id: null, shift: null, ...change }));
  const toggle = (f) => edit({ flags: flags.includes(f) ? flags.filter((x) => x !== f) : [...flags, f], ...(f === '-d' || f === '-s' ? { count: false } : {}) });
  const setShift = (next) => setState((s) => ({ ...s, shift: next, ...shiftSets(next.n, next.decode) }));

  const file = source === 'text' ? null : source;
  const input = file ? FILES[file] : `${text}\n`;
  const full = { ...state, file };
  const command = buildTr(full);
  const { plan, output, tips = [], error } = runTr(full, input);
  const rows = plan ? changes(plan, input, flags.includes('-c')) : [];
  const use = set2Use(flags);
  const noBreak = !error && output !== '' && !output.endsWith('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(command);
    } catch {
      setCopied('failed');
    }
  }

  return (
    <div className="calc nmap">
      <div>
        <span className="lbl">1. What do you want to do?</span>
        <div className="pill-group nmap-pills" role="group" aria-label="What do you want to do?">
          {GOALS.map((g) => (
            <button
              type="button"
              key={g.id}
              className={`pill${goal === g.id ? ' on' : ''}`}
              aria-pressed={goal === g.id}
              onClick={() => {
                setState(g);
                setSource('text');
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="nmap-body">
        <div className="tr-controls">
          {shift && (
            <div className="tr-shift">
              <label>
                <span className="lbl">
                  Shift by {shift.n} {shift.n === 1 ? 'letter' : 'letters'}
                </span>
                <input type="range" min="1" max="25" value={shift.n} onChange={(e) => setShift({ ...shift, n: Number(e.target.value) })} />
              </label>
              <div className="pill-group nmap-pills" role="group" aria-label="Direction">
                {[
                  [false, 'Encode'],
                  [true, 'Decode'],
                ].map(([decode, name]) => (
                  <button
                    type="button"
                    key={name}
                    className={`pill${shift.decode === decode ? ' on' : ''}`}
                    aria-pressed={shift.decode === decode}
                    onClick={() => {
                      if (decode === shift.decode) return;
                      // Carry the result over, so Decode undoes what Encode did.
                      const next = { ...shift, decode };
                      setState((s) => ({ ...s, shift: next, ...shiftSets(next.n, decode), text: !file && !error ? output.replace(/\n$/, '') : s.text }));
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <span className="calc-help">{shift.n === 13 ? 'This one is ROT13: doing it twice gives the text back.' : 'Don’t know the shift? Drag through all 25 until it reads.'}</span>
            </div>
          )}

          <div>
            <div className="tr-source">
              <span className="lbl" id="tr-text-lbl">
                2. Your text
              </span>
              <div className="pill-group nmap-pills" role="group" aria-label="Where the text comes from">
                {[['text', 'Typed'], ...Object.keys(FILES).map((f) => [f, f])].map(([v, name]) => (
                  <button type="button" key={v} className={`pill${source === v ? ' on' : ''}`} aria-pressed={source === v} onClick={() => setSource(v)}>
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              className="inp tr-text mono"
              rows={file ? 5 : 3}
              value={file ? input.replace(/\n$/, '') : text}
              readOnly={Boolean(file)}
              aria-labelledby="tr-text-lbl"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => setState((s) => ({ ...s, text: e.target.value }))}
            />
          </div>

          <div>
            <span className="lbl">3. Flags</span>
            <div className="tr-flags" role="group" aria-label="Flags">
              {FLAGS.map(([f, name]) => {
                const on = flags.includes(f);
                return (
                  <button type="button" key={f} className={`nmap-flag${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggle(f)}>
                    <code>{f}</code>
                    <span>{name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <SetField
            n={1}
            label={flags.includes('-c') ? '4. Set 1: the characters to leave out' : '4. Set 1: the characters to look for'}
            value={set1}
            help="Type characters, or tap to add a group."
            pieces={PIECES}
            onChange={(v) => edit({ set1: v })}
          />
          {use === 'none' ? (
            <p className="calc-help">-d only removes characters, so there is no set 2.</p>
          ) : (
            <SetField
              n={2}
              label={flags.includes('-d') ? '5. Set 2: the characters to squeeze' : '5. Set 2: what they become'}
              value={set2}
              help={use === 'optional' ? 'Can be left empty: tr then only squeezes repeats.' : 'Matched by position: first to first, second to second.'}
              pieces={flags.includes('-d') ? PIECES : SWAP_PIECES}
              onChange={(v) => edit({ set2: v })}
            />
          )}
        </div>

        <div className="nmap-panel">
          <div className="output calc-result">
            <span className="k">Your command</span>
            <pre>{command}</pre>
          </div>
          {error ? (
            <p className="error" role="alert">
              <RichText text={error} />
            </p>
          ) : (
            <div className="tr-result" role="status">
              <span className="lbl">What comes out</span>
              <pre className="mono">{output === '' ? <em>(nothing is left)</em> : output.replace(/\n$/, '')}</pre>
              {noBreak && <span className="calc-help">There’s no line break at the end, so the prompt will follow it on the same line.</span>}
            </div>
          )}
          <div className="calc-actions nmap-actions">
            <button type="button" className="try" onClick={copy} disabled={Boolean(error)}>
              {copied === command ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="try" onClick={() => onTry({ title: 'tr command builder', code: buildTr(full, { ascii: true }), cwd: '~' })} disabled={Boolean(error)}>
              <Icon path={PLAY} size={12} />
              Try it
            </button>
          </div>
          {copied === 'failed' && <p className="calc-help">Couldn’t copy. Select the command instead.</p>}
          {!error && (
            <p className="ref-text tr-explain">
              <RichText text={explain(full)} />
            </p>
          )}
          {tips.map((t) => (
            <p className="nmap-tip" key={t}>
              <RichText text={t} />
            </p>
          ))}

          {rows.length > 0 && (
            <details className="tr-chars" open={wide}>
              <summary className="lbl">Character by character</summary>
              <ul className="tr-map">
                {rows.slice(0, MAX_ROWS).map((r) => (
                  <li key={r.from} className={r.used ? 'used' : undefined}>
                    {charName(r.from)}
                    {r.to === 'removed' ? ' ✕' : r.to === 'squeezed' ? ' ×1' : ` → ${charName(r.to)}`}
                  </li>
                ))}
              </ul>
              <span className="calc-help">
                {rows.length > MAX_ROWS && `The first ${MAX_ROWS} of ${rows.length}. `}
                {flags.includes('-c') ? 'Only characters your text has are listed.' : 'Filled: characters your text has.'}
                {rows.some((r) => r.to === 'removed') && ' ✕ = removed.'}
                {rows.some((r) => r.to === 'squeezed') && ' ×1 = repeats become one.'}
              </span>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
