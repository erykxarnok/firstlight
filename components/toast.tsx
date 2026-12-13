"use client";

import { useCallback, useEffect, useState } from "react";

const VISIBLE_MS = 2500;

let lastToastId = 0;

/**
 * A small confirmation pill at the bottom of the screen. The message is also
 * announced to screen readers through a polite live region. Pass a message to
 * show one as soon as the component appears, and `aboveFab` to keep it clear of
 * a floating button.
 */
export function useToast(initialMessage?: string, options: { aboveFab?: boolean } = {}) {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(() =>
    initialMessage ? { message: initialMessage, id: 0 } : null,
  );

  // The timer belongs to the toast on screen. When the router hides the page,
  // the cleanup stops it, and it starts again when the page is shown, so a
  // toast left up by a quick navigation still goes away.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const show = useCallback((message: string) => setToast({ message, id: ++lastToastId }), []);

  const element = (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 z-[200] flex justify-center px-4 ${
        // The Studio's floating Live Preview button sits at the bottom on phones and tablets.
        options.aboveFab ? "bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] min-[1060px]:bottom-6" : "bottom-6"
      }`}
    >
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
