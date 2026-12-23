import type { Localized } from "@/i18n/config";

/**
 * Global, editable site configuration.
 * Contact details and social links live here — change them in one place.
 */
export const site = {
  name: "BIRYA",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://birya.dev",
  /** Proposed placeholder address — replace when the domain mailbox is live. */
  email: "hello@birya.dev",
  founder: {
    name: "Daniil Biriukov",
    /** Path to the founder portrait in /public. Leave null to show the designed placeholder frame. */
    portrait: "/images/daniil-biriukov.jpg" as string | null,
    /** Small square crop used for author bylines. */
    avatar: "/images/daniil-biriukov-avatar.jpg" as string | null,
  },
  /** Add profile URLs to show them in the header menu, contact section and footer. Empty entries are hidden. */
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/biryukovdl" },
    { label: "Telegram", href: "https://t.me/dbirya" },
    { label: "GitHub", href: "" },
  ] as Array<{ label: string; href: string }>,
} as const;

/** Texts used across the whole site, in every language. */
export const siteText: Localized<{
  tagline: string;
  title: string;
  /** One sentence that says what the company does; stands under the headline. */
  intro: string;
  description: string;
  location: string;
  role: string;
  talk: string;
  nav: Record<"solutions" | "work" | "about" | "journal" | "contact", string>;
}> = {
  en: {
    tagline: "Engineering intelligence into business.",
    title: "BIRYA® — Engineering intelligence into business",
    intro: "We connect your business systems, automate repetitive work with AI and turn your data into clear decisions.",
    description:
      "BIRYA® is an independent technology engineering and AI consultancy. We connect enterprise systems, transform business data and build intelligent solutions that make complex operations simpler.",
    location: "Based in Europe, working worldwide",
    role: "Founder & Technology Architect",
    talk: "Start a conversation",
    nav: { solutions: "Solutions", work: "Work", about: "About", journal: "Journal", contact: "Contact" },
  },
  sl: {
    tagline: "Vgrajujemo inteligenco v poslovanje.",
    title: "BIRYA® — Vgrajujemo inteligenco v poslovanje",
    intro: "Povežemo vaše poslovne sisteme, z umetno inteligenco avtomatiziramo ponavljajoče se delo in podatke spremenimo v jasne odločitve.",
    description:
      "BIRYA® je neodvisno svetovanje za tehnološki inženiring in umetno inteligenco. Povezujemo poslovne sisteme, urejamo podatke in gradimo pametne rešitve, ki poenostavijo zapleteno poslovanje.",
    location: "Sedež v Evropi, delo po vsem svetu",
    role: "Ustanovitelj in tehnološki arhitekt",
    talk: "Pogovorimo se",
    nav: { solutions: "Rešitve", work: "Projekti", about: "O nas", journal: "Zapisi", contact: "Kontakt" },
  },
  ru: {
    tagline: "Встраиваем интеллект в бизнес.",
    title: "BIRYA® — Встраиваем интеллект в бизнес",
    intro: "Связываем ваши бизнес-системы, автоматизируем рутину с помощью ИИ и превращаем данные в понятные решения.",
    description:
      "BIRYA® — независимый инженерный консалтинг в области технологий и искусственного интеллекта. Мы связываем корпоративные системы, приводим в порядок данные и создаём решения, которые упрощают сложную работу.",
    location: "Находимся в Европе, работаем по всему миру",
    role: "Основатель и технологический архитектор",
    talk: "Обсудить проект",
    nav: { solutions: "Решения", work: "Проекты", about: "О нас", journal: "Журнал", contact: "Контакты" },
  },
};

export const navigation = [
  { id: "solutions", href: "/solutions" },
  { id: "work", href: "/work" },
  { id: "about", href: "/about" },
  { id: "journal", href: "/journal" },
] as const;

export const activeSocials = () => site.socials.filter((s) => s.href.trim().length > 0);
