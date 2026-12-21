"use client";

import { Button } from "@/components/ui/Button";
import { marked } from "@/components/ui/Mark";
import { useT } from "@/i18n/client";

const TEXT = {
  en: { label: "404 — page not found", title: "This path leads *nowhere.*", text: "The page you were looking for doesn’t exist or has moved.", home: "Back to the homepage", work: "See selected work" },
  sl: { label: "404 — strani ni", title: "Ta pot ne vodi *nikamor.*", text: "Strani, ki jo iščete, ni ali pa se je preselila.", home: "Na domačo stran", work: "Izbrani projekti" },
  ru: { label: "404 — страница не найдена", title: "Этот путь ведёт *в никуда.*", text: "Страницы, которую вы искали, нет, или она переехала.", home: "На главную", work: "Избранные проекты" },
};

export function NotFoundView() {
  const t = useT(TEXT);
  return (
    <section className="relative flex min-h-[92svh] items-center pt-28">
      <div className="shell">
        <p className="eyebrow mb-8">{t.label}</p>
        <h1 className="display-xl max-w-[14ch] !text-[clamp(2.75rem,7vw,6.5rem)]">{marked(t.title)}</h1>
        <p className="lede mt-8 max-w-md">{t.text}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/">{t.home}</Button>
          <Button href="/work" variant="ghost">
            {t.work}
          </Button>
        </div>
      </div>
    </section>
  );
}
