import { useId, useState } from 'react';
import Icon from './Icon.jsx';
import { FLAG, FLAGS, FLAG_GROUPS, GOALS } from './nmapFlags.js';
import { buildNmap, fieldError, flagText, flagTips, isLocal, targetError, toggleFlag } from './nmapCommand.js';

const PLAY = 'M6 4l14 8-14 8V4Z';

/** The value box (or choices) for a flag that takes one. */
function FlagField({ flag, values, onValue }) {
  const id = useId();
  const value = values[flag.id] ?? flag.value;
  const error = fieldError(flag, values);
  if (flag.field === 'choice') {
    return (
      <div className="nmap-field pill-group nmap-pills" role="group" aria-label={`Value for ${flag.id}`}>
        {flag.choices.map(([v, label]) => (
          <button
            type="button"
            key={v}
            className={`pill${value === v ? ' on' : ''}`}
            aria-pressed={value === v}
            onClick={() => onValue(flag.id, v)}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }
  const help = error ?? (flag.hint && `For example: ${flag.hint}`) ?? null;
  return (
    <div className="nmap-field">
      <input
        className="inp nmap-inp"
        value={value}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label={`Value for ${flag.id}`}
        aria-invalid={Boolean(error)}
        aria-describedby={help || flag.optional ? id : undefined}
        onChange={(e) => onValue(flag.id, e.target.value)}
      />
      {(help || flag.optional) && (
        <span className={error ? 'nmap-bad calc-help' : 'calc-help'} id={id}>
          {[help, !error && flag.optional && 'Can be left empty.'].filter(Boolean).join(' · ')}
        </span>
      )}
    </div>
  );
}

/**
 * nmap command builder: switch on any flags, fill in the ones that take a
 * value, and read what each part of the finished command does.
 */
export default function NmapBuilder({ onTry }) {
  const [target, setTarget] = useState('localhost');
  const [on, setOn] = useState([]);
  const [values, setValues] = useState({});
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState([]);
  const [copied, setCopied] = useState('');

  const { command, error, rootFlags, noTarget } = buildNmap({ on, values }, target);
  const tips = flagTips(on);
  const badTarget = noTarget ? null : targetError(target, on);
  const local = isLocal(target);
  const setValue = (id, v) => setValues((all) => ({ ...all, [id]: v }));

  function toggle(id) {
    const next = toggleFlag(on, id);
    setOn(next.on);
    setNotice(next.dropped.length ? `Switched off ${next.dropped.join(', ')}: can’t be combined with ${id}.` : '');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(command);
    } catch {
      setCopied('failed');
    }
  }

  // The sandbox has no route to other machines, so it always scans itself.
  function tryIt() {
    const safe = { on: on.filter((f) => f !== '-iR'), values };
    onTry({ title: 'nmap command builder', code: buildNmap(safe, local && target.trim() ? target : 'localhost').command, cwd: '~' });
  }

  const search = query.trim().toLowerCase();
  const groups = FLAG_GROUPS.map((g) => ({
    ...g,
    shown: search ? g.flags.filter((f) => `${f.id} ${f.text} ${g.title}`.toLowerCase().includes(search)) : g.flags,
  })).filter((g) => g.shown.length);

  return (
    <div className="calc nmap">
      <div>
        <span className="lbl">1. What do you want to do? Pick any that fit</span>
        <div className="pill-group nmap-pills" role="group" aria-label="What do you want to do?">
          {GOALS.map(([id, label]) => (
            <button
              type="button"
              key={id}
              className={`pill${on.includes(id) ? ' on' : ''}`}
              aria-pressed={on.includes(id)}
              onClick={() => toggle(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="nmap-target">
        <span className="lbl">2. Target</span>
        <input
          className="inp"
          value={target}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={noTarget}
          aria-invalid={Boolean(badTarget)}
          aria-describedby="nmap-target-help"
          onChange={(e) => setTarget(e.target.value)}
        />
        <span className={badTarget ? 'calc-help nmap-bad' : 'calc-help'} id="nmap-target-help">
          {noTarget ? 'This command doesn’t scan, so it needs no target.' : (badTarget ?? 'One machine: 192.168.1.10. A whole network: 192.168.1.0/24')}
        </span>
      </label>

      <div className="nmap-body">
        <div className="nmap-panel">
          <div className="output calc-result">
            <span className="k">Your command</span>
            <pre aria-live="polite">{command}</pre>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="calc-actions nmap-actions">
            {on.length > 0 && (
              <button type="button" className="try" onClick={() => { setOn([]); setNotice(''); }}>
                Clear all
              </button>
            )}
            <button type="button" className="try" onClick={copy} disabled={Boolean(error)}>
              {copied === command ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="try" onClick={tryIt} disabled={Boolean(error)}>
              <Icon path={PLAY} size={12} />
              {local || noTarget ? 'Try it' : 'Try it on localhost'}
            </button>
          </div>
          <p className="calc-help" role="status">
            {notice || (copied === 'failed' ? 'Couldn’t copy. Select the command instead.' : 'Only scan machines you own or have permission to test.')}
          </p>

          <div className="nmap-on">
            {on.length === 0 && (
              <p className="ref-text">No flags yet: nmap checks the 1,000 most common TCP ports.</p>
            )}
            {rootFlags.length > 0 && (
              <div className="nmap-on-row">
                <div>
                  <code className="ref-code">sudo</code>
                  <span className="ref-text">Needed for {rootFlags.join(', ')}</span>
                </div>
              </div>
            )}
            {FLAGS.filter((f) => on.includes(f.id)).map((f) => (
              <div className="nmap-on-row" key={f.id}>
                <div>
                  <code className="ref-code">{flagText(f, values)}</code>
                  <span className="ref-text">{f.text}</span>
                </div>
                <button type="button" className="nmap-x" onClick={() => toggle(f.id)} aria-label={`Remove ${f.id}`}>
                  ×
                </button>
                {f.field && <FlagField flag={f} values={values} onValue={setValue} />}
                {tips[f.id] && <p className="nmap-tip">{tips[f.id]}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="nmap-catalogue">
          <label>
            <span className="lbl">3. All {FLAGS.length} flags</span>
            <input
              className="inp nmap-inp"
              type="search"
              placeholder="Search: firewall, slow, -sV…"
              value={query}
              autoCapitalize="off"
              spellCheck={false}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {groups.length === 0 && <p className="ref-text">No flag matches “{query}”.</p>}
          {groups.map((g) => {
            const count = g.flags.filter((f) => on.includes(f.id)).length;
            const isOpen = Boolean(search) || open.includes(g.id);
            return (
              <div className="nmap-group" key={g.id}>
                <button
                  type="button"
                  className="nmap-group-head"
                  aria-expanded={isOpen}
                  onClick={() => setOpen((o) => (o.includes(g.id) ? o.filter((x) => x !== g.id) : [...o, g.id]))}
                >
                  <span className="mono" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                  {g.title}
                  <span className={`nmap-count${count ? ' has' : ''}`}>{count ? `${count} on` : g.flags.length}</span>
                </button>
                {isOpen && (
                  <div className="nmap-flags">
                    {g.shown.map((f) => {
                      const active = on.includes(f.id);
                      return (
                        <div className="nmap-cell" key={f.id}>
                          <button type="button" className={`nmap-flag${active ? ' on' : ''}`} aria-pressed={active} onClick={() => toggle(f.id)}>
                            <code>{f.id}</code>
                            <span>{f.text}</span>
                            {f.root && <small>needs sudo</small>}
                          </button>
                          {active && f.field && <FlagField flag={FLAG[f.id]} values={values} onValue={setValue} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
