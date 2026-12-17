import { SECTIONS, SECTION_GROUPS, SANDBOX } from '../content/sections.js';
import Icon from './Icon.jsx';

const ALL = [...SECTIONS, SANDBOX];

/** The 3×3 pixel logo from Bit Lab. Filled squares = 1, outlined = 0, orange centre. */
function Logo() {
  const outline = { fill: 'none', stroke: 'var(--sage)', strokeWidth: 2 };
  const cells = [
    [2, 2, 'fill'], [21, 2, 'line'], [40, 2, 'fill'],
    [2, 21, 'line'], [21, 21, 'accent'], [40, 21, 'line'],
    [2, 40, 'fill'], [21, 40, 'line'], [40, 40, 'fill'],
  ];
  return (
    <svg className="brand-logo" width="40" height="40" viewBox="0 0 56 56" aria-hidden="true">
      {cells.map(([x, y, kind]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="14"
          height="14"
          {...(kind === 'line' ? outline : { fill: kind === 'accent' ? 'var(--orange)' : 'var(--sage)' })}
        />
      ))}
    </svg>
  );
}

export default function Sidebar({ activeId, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Logo />
        <div>
          <div className="brand-name">LX Cheatsheet</div>
          <div className="brand-tagline">Linux fundamentals</div>
        </div>
      </div>

      <nav className="tool-nav" aria-label="Sections">
        {SECTION_GROUPS.map((group) => {
          const items = ALL.filter((s) => s.group === group.id);
          const isRun = group.id === 'run';
          return (
            // --tab-count lets the phone layout put the group's tabs in one row.
            <div
              key={group.id}
              className={`tool-group tool-group--${isRun ? 'run' : 'sage'}`}
              style={{ '--tab-count': items.length }}
            >
              <span className="tool-group-title">{group.title}</span>
              <span className="tool-group-bar" />
              {items.map((s) => {
                const on = s.id === activeId;
                return (
                  <a
                    key={s.id}
                    href={`#/${s.id}`}
                    className={`tab ${isRun ? 'o' : 'm'}${on ? ' on' : ''}`}
                    aria-current={on ? 'page' : undefined}
                    onClick={() => onSelect(s.id)}
                  >
                    <span className="n">{s.num}</span>
                    <Icon path={s.icon} />
                    <span>{s.label}</span>
                  </a>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="cheat-sheet">
        <span className="cap muted">Alpine 3.19 sandbox · beginner level</span>
        <span className="cap muted">Try it runs a command</span>
      </div>

      <footer className="credits">
        <span className="credits-text">
          Built by <strong>Alex Pan</strong>
        </span>
        <a className="credits-link" href="https://www.linkedin.com/in/alexpanmk/" target="_blank" rel="noopener noreferrer">
          <Icon path="M4 9v11M4 4v.01M9 20v-6a4 4 0 0 1 8 0v6M9 9v11" size={14} />
          LinkedIn ↗
        </a>
      </footer>
    </aside>
  );
}
