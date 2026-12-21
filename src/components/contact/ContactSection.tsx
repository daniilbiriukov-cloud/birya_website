import { ArrowUpRight } from "lucide-react";
import { marked } from "@/components/ui/Mark";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { activeSocials, site, siteText } from "@/data/site";
import { getT } from "@/i18n/server";
import { ContactForm } from "./ContactForm";

const TEXT = {
  en: {
    title: ["Let’s make", "something work", "*better.*"],
    intro: "Tell us about your business, your systems or a process you would like to improve. Let’s explore how technology can help.",
    email: "Prefer email?",
    human: "Every message is read and answered by a person.",
  },
  sl: {
    title: ["Naj nekaj", "deluje", "*bolje.*"],
    intro: "Povejte nam o svojem poslovanju, sistemih ali procesu, ki bi ga radi izboljšali. Skupaj poglejmo, kako lahko pomaga tehnologija.",
    email: "Raje po e-pošti?",
    human: "Vsako sporočilo prebere in nanj odgovori človek.",
  },
  ru: {
    title: ["Сделаем так,", "чтобы работало", "*лучше.*"],
    intro: "Расскажите о своём бизнесе, системах или процессе, который хочется улучшить. Посмотрим вместе, чем поможет технология.",
    email: "Удобнее по почте?",
    human: "Каждое сообщение читает и отвечает на него человек.",
  },
};

/** Contact: a short invitation on the left, the form on a solid card. */
export function ContactSection({ as = "h2", page = false }: { as?: "h1" | "h2"; page?: boolean }) {
  const t = getT(TEXT);
  const s = getT(siteText);
  return (
    <div className={page ? "shell grid gap-14 pb-28 pt-36 md:pb-36 md:pt-48 lg:grid-cols-12" : "shell grid gap-14 py-28 md:py-36 lg:grid-cols-12"}>
      <div className="lg:col-span-5">
        <p className="eyebrow flex items-center gap-3">
          {!page && (
            <>
              <span className="text-fg">08</span>
              <span className="h-px w-6 bg-line-strong" aria-hidden />
            </>
          )}
          <span>{s.nav.contact}</span>
        </p>
        <RevealLines as={as} lines={t.title.map(marked)} className="display-lg mt-8" />
        <Reveal className="lede mt-7 max-w-md" delay={0.15}>
          {t.intro}
        </Reveal>
        <div className="mt-12 space-y-6">
          <div>
            <p className="label">{t.email}</p>
            <a href={`mailto:${site.email}`} className="group/m mt-1 inline-flex items-center gap-2 font-display text-xl">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/m:border-accent">{site.email}</span>
              <ArrowUpRight size={16} className="text-accent transition-transform group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
            </a>
          </div>
          {activeSocials().length > 0 && (
            <div className="flex gap-5 text-[0.9375rem]">
              {activeSocials().map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="text-fg2 hover:text-fg">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
          <p className="text-[0.9375rem] text-fg2">
            {s.location}. {t.human}
          </p>
        </div>
      </div>
      <div className="lg:col-span-7">
        <div className="rounded-[1.75rem] border border-line bg-elevated p-6 shadow-[var(--shadow-lg)] md:p-10">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
