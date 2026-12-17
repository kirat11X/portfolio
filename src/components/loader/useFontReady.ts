import { useEffect, useState } from 'react';

/** True once the given font face is usable, or after `timeoutMs` fallback. */
export function useFontReady(font: string, timeoutMs = 1200): boolean {
  const [ready, setReady] = useState(() => {
    if (typeof document === 'undefined' || !document.fonts) return true;
    try {
      return document.fonts.check(font);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (ready || typeof document === 'undefined' || !document.fonts) return;
    let alive = true;
    const done = () => {
      if (alive) setReady(true);
    };
    document.fonts.load(font).then(done, done);
    const timer = window.setTimeout(done, timeoutMs);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [ready, font, timeoutMs]);

  return ready;
}
