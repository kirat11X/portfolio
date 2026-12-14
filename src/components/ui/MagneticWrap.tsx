import { useCallback, useRef, type MouseEvent, type ReactNode } from 'react';

interface MagneticWrapProps {
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Subtle pointer-following spring wrap for fine-pointer CTAs. */
export function MagneticWrap({ children, disabled = false, className = 'inline-block' }: MagneticWrapProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const handleMove = useCallback(
    (e: MouseEvent<HTMLSpanElement>) => {
      if (disabled) return;
      if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    },
    [disabled],
  );

  const handleLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = '';
  }, []);

  return (
    <span
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`${className} transition-transform duration-300 ease-out-expo`}
    >
      {children}
    </span>
  );
}
