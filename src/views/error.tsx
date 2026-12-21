"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { useT } from "@/i18n/client";

const TEXT = {
  en: { label: "Something went wrong", title: "This section didn’t load.", text: "The error has been logged in your browser console. You can try again.", retry: "Try again" },
  sl: { label: "Nekaj je šlo narobe", title: "Ta del se ni naložil.", text: "Napaka je zapisana v konzoli brskalnika. Lahko poskusite znova.", retry: "Poskusi znova" },
  ru: { label: "Что-то пошло не так", title: "Этот раздел не загрузился.", text: "Ошибка записана в консоль браузера. Можно попробовать ещё раз.", retry: "Попробовать ещё раз" },
};

/** Route-level error boundary. */
export default function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT(TEXT);
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="flex min-h-[80svh] items-center pt-28">
      <div className="shell">
        <p className="eyebrow mb-8 !text-caution">{t.label}</p>
        <h1 className="display-lg max-w-[16ch]">{t.title}</h1>
        <p className="lede mb-10 mt-6 max-w-md">
          {t.text} {error.digest && <span className="font-mono text-[0.8em] text-muted">{error.digest}</span>}
        </p>
        <Button icon={null} onClick={reset}>
          {t.retry}
        </Button>
      </div>
    </section>
  );
}
