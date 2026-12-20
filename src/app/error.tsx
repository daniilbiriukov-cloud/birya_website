"use client";

import { useEffect } from "react";

/** Route-level error boundary. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="flex min-h-[80svh] items-center pt-28">
      <div className="shell">
        <p className="eyebrow mb-8 text-caution">Something went wrong</p>
        <h1 className="display-lg max-w-[16ch]">This section didn&apos;t load.</h1>
        <p className="lede mt-6 max-w-md">The error has been logged in your browser console{error.digest ? ` (ref ${error.digest})` : ""}. You can retry this section.</p>
        <button type="button" onClick={reset} className="mt-10 rounded-full bg-fg px-5 py-3 text-[0.9375rem] font-medium text-bg shadow-[var(--shadow-md)]">
          Retry
        </button>
      </div>
    </section>
  );
}
