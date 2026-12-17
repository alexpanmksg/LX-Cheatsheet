import { useMemo } from 'react';
import { tokenizeShell } from './shellTokens.js';

/** A read-only, highlighted shell snippet. Each line starts with a faint `$`. */
export default function CodeBlock({ code }) {
  const lines = useMemo(() => tokenizeShell(code), [code]);
  return (
    <pre className="code">
      <code>
        {lines.map((runs, i) => (
          <span key={i}>
            <span className="tok-prompt" aria-hidden="true">
              ${' '}
            </span>
            {runs.map(([text, cls], j) =>
              cls ? (
                <span key={j} className={cls}>
                  {text}
                </span>
              ) : (
                text
              ),
            )}
            {i < lines.length - 1 ? '\n' : null}
          </span>
        ))}
      </code>
    </pre>
  );
}
