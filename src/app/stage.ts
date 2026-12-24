import { DestroyRef, ElementRef, computed, effect, inject, signal, untracked, type Signal } from '@angular/core';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Decides when the host element plays its construction. Call from a constructor or field initializer.
 *
 * - `ghost`: faint underdrawing, waiting for its turn.
 * - `live`: active, on screen, and drawing itself.
 * - `still`: finished with no motion.
 */
export function stage(active: Signal<boolean>, paused: Signal<boolean>) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const visible = signal(false);
  const seen = signal(false);
  const reduced = signal(reducedMotion.matches);
  const started = signal(false);

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible.set(entry.isIntersecting);
      if (entry.intersectionRatio >= 0.3) seen.set(true);
    },
    { threshold: [0, 0.3] },
  );
  observer.observe(host);

  const onMotionChange = () => reduced.set(reducedMotion.matches);
  reducedMotion.addEventListener('change', onMotionChange);
  inject(DestroyRef).onDestroy(() => {
    observer.disconnect();
    reducedMotion.removeEventListener('change', onMotionChange);
  });

  // Pausing freezes a drawing in progress. One that becomes active while
  // paused is shown finished, so its content is never missing.
  effect(() => {
    const ready = active() && seen();
    const isPaused = paused();
    untracked(() => started.set(ready && (started() || !isPaused)));
  });

  return {
    halted: computed(() => paused() || !visible()),
    state: computed(() => {
      if (!active() || !seen()) return 'ghost';
      return started() && !reduced() ? 'live' : 'still';
    }),
  };
}
