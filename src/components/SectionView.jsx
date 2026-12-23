import CodeBlock from './CodeBlock.jsx';
import RichText from './RichText.jsx';
import Icon from './Icon.jsx';
import PermCalc from './PermCalc.jsx';
import NmapBuilder from './NmapBuilder.jsx';
import TrBuilder from './TrBuilder.jsx';

const PLAY = 'M6 4l14 8-14 8V4Z';

// The sandbox's own copies of the practice scripts, so the source shown is the source that runs.
const SCRIPT_DIR = '../../sandbox/files/home/scripts/';
const SCRIPTS = import.meta.glob('../../sandbox/files/home/scripts/*.sh', { query: '?raw', import: 'default', eager: true });

/** One cheatsheet section: quick reference, examples with output, and traps. */
export default function SectionView({ section, onTry }) {
  return (
    <div className="sheet">
      {section.explainer && (
        <a className="explainer-link" href={`${import.meta.env.BASE_URL}explainer/index.html#${section.explainer}`}>
          <Icon path={PLAY} size={12} />
          See it animated: the permissions explainer
        </a>
      )}

      <section className="sheet-block" aria-labelledby={`${section.id}-ref`}>
        <span className="cap" id={`${section.id}-ref`}>
          Quick reference
        </span>
        <div className="ref-rows">
          {section.ref.map(([code, text]) => (
            <div className="ref-row" key={code}>
              <code className="ref-code">{code}</code>
              <span className="ref-text">
                <RichText text={text} />
              </span>
            </div>
          ))}
        </div>
      </section>

      {section.widget === 'permcalc' && (
        <section className="sheet-block" aria-labelledby={`${section.id}-calc`}>
          <span className="cap" id={`${section.id}-calc`}>
            Permission calculator
          </span>
          <PermCalc onTry={onTry} />
        </section>
      )}

      {section.widget === 'nmap' && (
        <section className="sheet-block" aria-labelledby={`${section.id}-nmap`}>
          <span className="cap" id={`${section.id}-nmap`}>
            nmap command builder
          </span>
          <NmapBuilder onTry={onTry} />
        </section>
      )}

      {section.widget === 'tr' && (
        <section className="sheet-block" aria-labelledby={`${section.id}-tr`}>
          <span className="cap" id={`${section.id}-tr`}>
            tr command builder
          </span>
          <TrBuilder onTry={onTry} />
        </section>
      )}

      <section className="sheet-block" aria-labelledby={`${section.id}-ex`}>
        <span className="cap" id={`${section.id}-ex`}>
          Examples
        </span>
        <div className="examples">
          {section.examples.map((ex, i) => (
            <article className="example" key={ex.title}>
              <div className="example-head">
                <span className="example-title">
                  <span className="tab-n mono">{`${section.num}.${i + 1}`}</span> {ex.title}
                </span>
                <button
                  type="button"
                  className="try"
                  onClick={() => onTry(ex)}
                  aria-label={`Run "${ex.title}" in the sandbox`}
                >
                  <Icon path={PLAY} size={12} />
                  Try it
                </button>
              </div>
              {ex.script && (
                <div className="script">
                  <span className="k">{ex.script}</span>
                  <CodeBlock code={SCRIPTS[SCRIPT_DIR + ex.script].trimEnd()} prompt={false} />
                </div>
              )}
              <CodeBlock code={ex.code} />
              {ex.out !== undefined && (
                <div className="output">
                  <span className="k">{ex.check === false ? 'Output (example run)' : 'Output'}</span>
                  <pre>{ex.out}</pre>
                </div>
              )}
              {ex.note && (
                <p className="example-note">
                  <RichText text={ex.note} />
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {section.traps?.length > 0 && (
        <section className="sheet-block" aria-labelledby={`${section.id}-traps`}>
          <span className="cap" id={`${section.id}-traps`}>
            Watch out
          </span>
          <div className="traps">
            {section.traps.map((t) => (
              <p className="error" key={t}>
                <RichText text={t} />
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
