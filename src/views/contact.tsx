import type { Metadata } from "next";
import { ContactSection } from "@/components/contact/ContactSection";
import type { Lang } from "@/i18n/config";
import { pageMeta } from "@/i18n/metadata";
import { setLang } from "@/i18n/server";

const META = {
  en: { title: "Contact — Start a Conversation", description: "Tell BIRYA about your business, your systems or a process you would like to improve." },
  sl: { title: "Kontakt — pogovorimo se", description: "Povejte nam o svojem poslovanju, sistemih ali procesu, ki bi ga radi izboljšali." },
  ru: { title: "Контакты — обсудить проект", description: "Расскажите о своём бизнесе, системах или процессе, который хочется улучшить." },
};

export const contactMeta = (lang: Lang): Metadata => pageMeta(lang, "/contact", META[lang]);

export function ContactView({ lang }: { lang: Lang }) {
  setLang(lang);
  return <ContactSection as="h1" page />;
}
