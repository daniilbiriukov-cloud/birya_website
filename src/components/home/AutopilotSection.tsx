import { LivePanel } from "@/components/live/LivePanel";
import { marked } from "@/components/ui/Mark";
import { MoreLink } from "@/components/ui/MoreLink";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { getT } from "@/i18n/server";

const TEXT = {
  en: {
    label: "In motion",
    title: ["Work that", "*finishes itself.*"],
    intro: "This is what automation looks like on an ordinary day. Tasks arrive in any order and leave done.",
    beats: [
      ["Reads", "An invoice, an order, a delivery note: the content is recognised wherever it arrives."],
      ["Checks", "Amounts, stock and customer data are compared with what your systems already know."],
      ["Asks", "Anything unusual stops and waits. A person decides, then the work carries on."],
    ],
    demo: "Try the interactive demo",
  },
  sl: {
    label: "V gibanju",
    title: ["Delo, ki se", "*opravi samo.*"],
    intro: "Tako je videti avtomatizacija na običajen dan. Naloge prihajajo v poljubnem vrstnem redu in odidejo opravljene.",
    beats: [
      ["Prebere", "Račun, naročilo, dobavnica: vsebino prepozna ne glede na to, kam prispe."],
      ["Preveri", "Zneske, zalogo in podatke o strankah primerja s tem, kar vaši sistemi že vedo."],
      ["Vpraša", "Vse nenavadno se ustavi in počaka. Odloči človek, nato delo teče naprej."],
    ],
    demo: "Preizkusite interaktivni prikaz",
  },
  ru: {
    label: "В движении",
    title: ["Работа, которая", "идёт *сама.*"],
    intro: "Так выглядит автоматизация в обычный день. Задачи приходят в любом порядке, а уходят выполненными.",
    beats: [
      ["Читает", "Счёт, заказ, накладная: содержимое распознаётся, куда бы документ ни пришёл."],
      ["Проверяет", "Суммы, остатки и данные клиентов сверяются с тем, что ваши системы уже знают."],
      ["Спрашивает", "Всё необычное останавливается и ждёт. Решает человек, и работа идёт дальше."],
    ],
    demo: "Попробовать интерактивное демо",
  },
};

/** The live board at home in the page, with the same story in words beside it. */
export function AutopilotSection({ number }: { number: string }) {
  const t = getT(TEXT);
  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <p className="eyebrow mb-8 flex items-center gap-3">
          <span className="text-fg">{number}</span>
          <span className="h-px w-6 bg-line-strong" aria-hidden />
          <span>{t.label}</span>
        </p>
        <RevealLines lines={t.title.map(marked)} className="display-lg" />
        <Reveal className="lede mt-7 max-w-[44ch]" delay={0.12}>
          {t.intro}
        </Reveal>
        <Reveal as="ol" stagger={0.09} className="mt-10 border-t border-line">
          {t.beats.map(([title, text]) => (
            <li key={title} className="grid grid-cols-[7.75rem_1fr] gap-4 border-b border-line py-5">
              <h3 className="font-display text-[1.25rem] leading-snug tracking-[-0.02em]">{title}</h3>
              <p className="text-[0.9688rem] leading-relaxed text-fg2">{text}</p>
            </li>
          ))}
        </Reveal>
        <MoreLink href="/work/intelligent-workflow-automation" className="mt-9">
          {t.demo}
        </MoreLink>
      </div>
      <LivePanel scene="autopilot" className="h-[34rem] md:h-[42rem] lg:col-span-7" />
    </div>
  );
}
