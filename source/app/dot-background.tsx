'use client';

import { useEffect, useRef } from 'react';

export function DotBackground() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    let frame = 0;
    let fade: ReturnType<typeof setTimeout> | undefined;
    let x = 0;
    let y = 0;
    const dim = () => {
      clearTimeout(fade);
      element.style.opacity = '0';
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        element.style.setProperty('--pointer-x', `${x}px`);
        element.style.setProperty('--pointer-y', `${y}px`);
        element.style.opacity = '1';
        frame = 0;
      });
      clearTimeout(fade);
      fade = setTimeout(dim, 180);
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) dim(); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', leave);
    window.addEventListener('blur', dim);
    window.addEventListener('pointercancel', dim);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', dim);
      window.removeEventListener('pointercancel', dim);
    };
  }, []);
  return <div ref={layer} className="dot-pointer-light" aria-hidden="true" />;
}
