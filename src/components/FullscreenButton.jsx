import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

const ENTER = 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5';
const EXIT = 'M9 4v5H4M15 4v5h5M15 20v-5h5M4 15h5v5';

/**
 * Puts the whole app in full screen and back. Hidden where the browser has no
 * Fullscreen API for pages (Safari on iPhone). Esc also leaves full screen.
 */
export default function FullscreenButton() {
  const supported = document.fullscreenEnabled === true;
  const [on, setOn] = useState(() => Boolean(document.fullscreenElement));
  const [error, setError] = useState('');

  useEffect(() => {
    const onChange = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  if (!supported) return null;

  async function toggle() {
    setError('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError('The browser blocked full screen.');
    }
  }

  return (
    <div className="fullscreen">
      {error && (
        <span className="fullscreen-error" role="alert">
          {error}
        </span>
      )}
      <button
        type="button"
        className={`fsbtn${on ? ' on' : ''}`}
        aria-label={on ? 'Exit full screen' : 'Full screen'}
        onClick={toggle}
      >
        <Icon path={on ? EXIT : ENTER} size={16} />
        {/* Phones show the icon only (mobile.css). */}
        <span className="fsbtn-label">{on ? 'Exit full screen' : 'Full screen'}</span>
      </button>
    </div>
  );
}
