"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VISIBLE_MS = 2500;

/**
 * A small confirmation pill at the bottom of the screen. The message is also
 * announced to screen readers through a polite live region.
 */
export function useToast() {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = useCallback((message: string) => {
    window.clearTimeout(timer.current);
    setToast({ message, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), VISIBLE_MS);
  }, []);

  const element = (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[200] flex justify-center px-4">
      {toast ? (
        <p
          key={toast.id}
          className="inline-flex max-w-full animate-[toast-in_0.25s_var(--ease-out-soft)] items-center gap-2.5 rounded-full bg-forest px-5 py-[11px] text-[13px] font-semibold text-paper shadow-[0_16px_36px_rgb(19_34_21/0.28)]"
        >
          <span className="lime-dot" aria-hidden="true" />
          {toast.message}
        </p>
      ) : null}
    </div>
  );

  return { show, element };
}
