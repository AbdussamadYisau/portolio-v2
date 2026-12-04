import { useEffect } from 'react';

const THRESHOLD = 140; // Stay expanded until the header's own height has scrolled by.
const MIN_DELTA = 6; // Ignore scroll jitter smaller than this.

// Sets data-compact on the header while scrolling down; scrolling up or focusing inside expands it.
// Styling (mobile only) lives in globals.css. --nav-h holds the nav's height so CSS can collapse it
// while adding the same amount as margin, keeping the sticky header's layout space constant.
export default function useCompactHeader(ref) {
  useEffect(() => {
    const header = ref.current;
    const nav = header?.querySelector('nav');
    if (!header || !nav) return;
    let compact = false;
    let lastY = window.scrollY;
    let frame = 0;
    // Measured ahead of time (not at collapse), so the transition starts from the real height.
    const measure = () => { if (!compact) header.style.setProperty('--nav-h', `${nav.offsetHeight}px`); };
    measure();
    document.fonts?.ready.then(measure);
    const set = next => {
      if (next === compact) return;
      compact = next;
      header.dataset.compact = String(next);
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= THRESHOLD) { set(false); lastY = y; return; }
      const delta = y - lastY;
      if (Math.abs(delta) < MIN_DELTA) return;
      if (!header.contains(document.activeElement)) set(delta > 0);
      lastY = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onFocus = () => set(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    header.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      header.removeEventListener('focusin', onFocus);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
