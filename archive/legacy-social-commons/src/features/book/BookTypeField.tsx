import { useEffect, useRef, useState } from 'react';
import { registerMistSnapshot } from './mistSnapshot';
import type { TypeFieldScene } from './typeFieldScene';

export function BookTypeField() {
  const canvas = useRef<HTMLCanvasElement>(null),
    owner = useRef<TypeFieldScene | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReady(false);
      setReduced(media.matches);
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    const main = canvas.current?.closest('main');
    if (paused || main?.inert || main?.dataset.overlayOpen === 'true') owner.current?.pause();
    else owner.current?.resume();
  }, [paused]);
  useEffect(() => {
    if (reduced) return;
    const element = canvas.current!,
      root = element.closest<HTMLElement>('.book-contents')!,
      main = element.closest<HTMLElement>('main');
    let cancelled = false,
      unregister = () => {},
      touch: { x: number; y: number } | undefined,
      timer: ReturnType<typeof setTimeout> | undefined;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if ((event.target as HTMLElement).closest('a,button')) return owner.current?.leave();
      const r = element.getBoundingClientRect();
      owner.current?.point((event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height);
    };
    const leave = () => owner.current?.leave();
    const pointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') leave();
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType === 'touch') touch = { x: event.clientX, y: event.clientY };
    };
    const up = (event: PointerEvent) => {
      if (
        !touch ||
        Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10 ||
        (event.target as HTMLElement).closest('a,button')
      ) {
        touch = undefined;
        return;
      }
      const r = element.getBoundingClientRect();
      owner.current?.point((event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height);
      clearTimeout(timer);
      timer = setTimeout(leave, 700);
      touch = undefined;
    };
    const cancel = () => {
      touch = undefined;
      leave();
    };
    const syncNavigationPause = () => {
      if (pausedRef.current || main?.inert || main?.dataset.overlayOpen === 'true')
        owner.current?.pause();
      else owner.current?.resume();
    };
    const navigation = new MutationObserver(syncNavigationPause);
    if (main)
      navigation.observe(main, {
        attributes: true,
        attributeFilter: ['inert', 'data-overlay-open'],
      });
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', pointerLeave);
    root.addEventListener('pointerdown', down, { passive: true });
    root.addEventListener('pointerup', up, { passive: true });
    root.addEventListener('pointercancel', cancel);
    void import('./typeFieldScene')
      .then((m) => {
        if (cancelled) throw new Error('Cancelled scene');
        return m.createTypeFieldScene(element, () => !cancelled);
      })
      .then((scene) => {
        if (cancelled) {
          scene.dispose();
          return;
        }
        owner.current = scene;
        setReady(true);
        syncNavigationPause();
        (element as HTMLCanvasElement & { typeScene?: TypeFieldScene }).typeScene = scene;
        element.dataset.bookMistState = 'ready';
        element.classList.add('has-type-scene');
        element.parentElement?.classList.add('has-live-type-scene');
        unregister = registerMistSnapshot(element, () => scene.capture());
      })
      .catch(() => {
        if (!cancelled) element.dataset.bookMistState = 'fallback';
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      unregister();
      navigation.disconnect();
      element.classList.remove('has-type-scene');
      element.parentElement?.classList.remove('has-live-type-scene');
      owner.current?.dispose();
      owner.current = null;
      delete (element as HTMLCanvasElement & { typeScene?: TypeFieldScene }).typeScene;
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', pointerLeave);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', cancel);
    };
  }, [reduced]);
  return (
    <>
      <div className="book-landscape book-type-landscape" aria-hidden="true">
        <picture className="book-type-picture">
          <source
            media="(max-width: 700px)"
            srcSet="/type-study/materials/type-home-static-mobile.webp"
          />
          <img
            className="book-type-poster"
            src="/type-study/materials/type-home-static.webp"
            alt=""
            fetchPriority="high"
            width={1440}
            height={576}
          />
        </picture>
        <canvas
          className="book-mist book-type-canvas"
          ref={canvas}
          data-book-mist-state="pending"
        />
      </div>
      {ready && !reduced && (
        <button
          className="book-mist-control type-motion-control"
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((v) => !v)}
        >
          {paused ? '继续动效' : '暂停动效'}
        </button>
      )}
    </>
  );
}
