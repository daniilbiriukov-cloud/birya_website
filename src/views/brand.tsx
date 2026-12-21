import type { Metadata } from "next";
import { Download } from "lucide-react";
import { WolfConstruct } from "@/components/brand/WolfConstruct";
import { WolfMark } from "@/components/brand/WolfMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { PageHeader } from "@/components/layout/PageHeader";
import { Photo } from "@/components/ui/Photo";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteText } from "@/data/site";
import type { Lang } from "@/i18n/config";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";
import { cn } from "@/lib/utils";

const TEXT = {
  en: {
    meta: { title: "Brand Identity", description: "The BIRYA® visual identity: geometric wolf mark, wordmark, monogram, the ribbon of light, pictures, colour and typography." },
    head: {
      label: "Brand · identity system 4.0",
      title: ["A wolf drawn", "like an", "*architecture.*"],
      intro: "The name carries a personal meaning: the founder’s surname is associated with the wolf — a symbol of intelligence, independence, precision and strategic thinking. The mark is built from straight edges and three cuts, so it stays legible from a 16-pixel favicon to a building-sized wall.",
    },
    construction: { label: "Construction", title: ["Drawn from", "straight lines."] },
    constructionText: "Fifteen nodes, twenty-six edges. The silhouette uses nine; the facets resolve ears, brow, eyes and snout. The construction drawing doubles as the brand’s motion signature.",
    mark: { label: "Mark & wordmark", title: ["Monochrome first."], intro: "The logo is black, white or grey, never green. Green belongs to the work." },
    variants: ["Near-black on warm white", "Warm white on near-black", "Graphite on light grey"],
    files: ["Mark", "Lockup"],
    monogram: { label: "Monogram & favicon", title: ["Small sizes,", "same character."] },
    monogramText: "For avatars, app icons and documents. The favicon follows the visitor’s light or dark system setting.",
    light: { label: "Light and pictures", title: ["One ribbon", "of *light.*"] },
    lightText: "A single soft ribbon of light stands behind every page. It does not move, and it steps back wherever there is something to read. The pictures are made in the same light: graphite, metal and one green part that carries the meaning. No people, no stock photography.",
    colour: { label: "Colour", title: ["Black, white", "and one *green.*"], intro: "A neutral foundation with a single deep green. The key word of a headline is reversed out of a solid block. Light and dark themes are one system, not two websites." },
    roles: ["Text on black, marked words", "Light background", "Body text on black", "Secondary text", "Green for text on black", "Green for surfaces", "Cards on black", "Main background"],
    names: ["White", "Paper", "Mist", "Steel", "Leaf", "Deep green", "Carbon", "Black"],
    data: "Data colours",
    dataText: "Used only in charts, in this order, with green first. Checked for colour-blind separation and contrast in both themes.",
    dataNames: ["Green", "Ochre", "Violet", "Terracotta", "Plum"],
    type: { label: "Typography", title: ["Editorial, calm,", "easy to read."] },
    typeRoles: ["headlines", "body and interface", "small annotations and code"],
    typeNote: "Russian headlines are set in Onest, because Instrument Sans has no Cyrillic letters.",
  },
  sl: {
    meta: { title: "Celostna podoba", description: "Vizualna podoba BIRYA®: geometrijski volk, napis, monogram, trak svetlobe, slike, barva in tipografija." },
    head: {
      label: "Znamka · podoba 4.0",
      title: ["Volk, narisan", "kot", "*arhitektura.*"],
      intro: "Ime ima osebni pomen: ustanoviteljev priimek je povezan z volkom, simbolom bistrosti, neodvisnosti, natančnosti in strateškega razmišljanja. Znak je zgrajen iz ravnih robov in treh izrezov, zato ostane berljiv od ikone s 16 piksli do stene na stavbi.",
    },
    construction: { label: "Konstrukcija", title: ["Narisan iz", "ravnih črt."] },
    constructionText: "Petnajst vozlišč, šestindvajset robov. Silhueta jih uporabi devet, ploskve pa izrišejo ušesa, čelo, oči in smrček. Konstrukcijska risba je hkrati tudi gibljivi podpis znamke.",
    mark: { label: "Znak in napis", title: ["Najprej enobarvno."], intro: "Logotip je črn, bel ali siv, nikoli zelen. Zelena pripada delu." },
    variants: ["Skoraj črna na topli beli", "Topla bela na skoraj črni", "Grafitna na svetlo sivi"],
    files: ["Znak", "Logotip"],
    monogram: { label: "Monogram in ikona", title: ["Majhne velikosti,", "isti značaj."] },
    monogramText: "Za profilne slike, ikone aplikacij in dokumente. Ikona strani sledi svetli ali temni nastavitvi obiskovalca.",
    light: { label: "Svetloba in slike", title: ["En sam trak", "*svetlobe.*"] },
    lightText: "Za vsako stranjo stoji en mehek trak svetlobe. Ne premika se in se umakne povsod, kjer je kaj za brati. V isti svetlobi so nastale tudi slike: grafit, kovina in en zelen del, ki nosi pomen. Brez ljudi in brez fotografij iz zalog.",
    colour: { label: "Barva", title: ["Črna, bela", "in ena *zelena.*"], intro: "Nevtralna osnova z eno globoko zeleno. Ključna beseda naslova je izrezana iz polnega bloka. Svetla in temna tema sta en sistem, ne dve spletni strani." },
    roles: ["Besedilo na črni, označene besede", "Svetlo ozadje", "Tekoče besedilo na črni", "Drugotno besedilo", "Zelena za besedilo na črni", "Zelena za ploskve", "Kartice na črni", "Glavno ozadje"],
    names: ["Bela", "Papir", "Meglica", "Jeklo", "List", "Globoka zelena", "Ogljik", "Črna"],
    data: "Barve podatkov",
    dataText: "Samo za grafe, v tem vrstnem redu, zelena je prva. Preverjene glede barvne slepote in kontrasta v obeh temah.",
    dataNames: ["Zelena", "Oker", "Vijolična", "Terakota", "Slivova"],
    type: { label: "Tipografija", title: ["Uredniško, mirno,", "lahko berljivo."] },
    typeRoles: ["naslovi", "besedilo in vmesnik", "drobne oznake in koda"],
    typeNote: "Ruski naslovi so v pisavi Onest, ker Instrument Sans nima cirilice.",
  },
  ru: {
    meta: { title: "Фирменный стиль", description: "Визуальный стиль BIRYA®: геометрический волк, надпись, монограмма, лента света, изображения, цвет и шрифты." },
    head: {
      label: "Бренд · стиль 4.0",
      title: ["Волк, который", "начерчен как", "*архитектура.*"],
      intro: "У имени личный смысл: фамилия основателя связана с волком, символом ума, независимости, точности и стратегического мышления. Знак построен из прямых граней и трёх вырезов, поэтому читается и на иконке в 16 пикселей, и на стене здания.",
    },
    construction: { label: "Построение", title: ["Начерчен", "прямыми линиями."] },
    constructionText: "Пятнадцать узлов, двадцать шесть рёбер. Силуэту хватает девяти, остальные грани рисуют уши, лоб, глаза и нос. Этот чертёж служит и анимированной подписью бренда.",
    mark: { label: "Знак и надпись", title: ["Сначала без цвета."], intro: "Логотип бывает чёрным, белым или серым, но не зелёным. Зелёный принадлежит работе." },
    variants: ["Почти чёрный на тёплом белом", "Тёплый белый на почти чёрном", "Графит на светло-сером"],
    files: ["Знак", "Логотип"],
    monogram: { label: "Монограмма и иконка", title: ["Мелкие размеры,", "тот же характер."] },
    monogramText: "Для аватаров, иконок приложений и документов. Иконка сайта следует светлой или тёмной настройке посетителя.",
    light: { label: "Свет и изображения", title: ["Одна лента", "*света.*"] },
    lightText: "За каждой страницей стоит одна мягкая лента света. Она не движется и отступает там, где есть что читать. В том же свете сделаны изображения: графит, металл и одна зелёная деталь, которая несёт смысл. Без людей и без фотостоков.",
    colour: { label: "Цвет", title: ["Чёрный, белый", "и один *зелёный.*"], intro: "Нейтральная основа и единственный глубокий зелёный. Ключевое слово заголовка вырезано из сплошного блока. Светлая и тёмная темы — одна система, а не два сайта." },
    roles: ["Текст на чёрном, выделенные слова", "Светлый фон", "Основной текст на чёрном", "Вторичный текст", "Зелёный для текста на чёрном", "Зелёный для плашек", "Карточки на чёрном", "Основной фон"],
    names: ["Белый", "Бумага", "Туман", "Сталь", "Лист", "Тёмно-зелёный", "Карбон", "Чёрный"],
    data: "Цвета данных",
    dataText: "Только для графиков и в этом порядке, зелёный первый. Проверены на различимость при дальтонизме и на контраст в обеих темах.",
    dataNames: ["Зелёный", "Охра", "Фиолетовый", "Терракота", "Сливовый"],
    type: { label: "Шрифты", title: ["Журнально, спокойно,", "легко читать."] },
    typeRoles: ["заголовки", "текст и интерфейс", "мелкие подписи и код"],
    typeNote: "Русские заголовки набраны шрифтом Onest: в Instrument Sans нет кириллицы.",
  },
};

const PALETTE = ["#FFFFFF", "#F1F2F1", "#D8DCDA", "#AAB1AD", "#6CC7A0", "#1A6349", "#121414", "#0B0C0C"];
/** Light and dark step of each chart colour: --viz-1 … --viz-5 in globals.css. */
const DATA = [
  ["#1F7A57", "#2F8F66"],
  ["#C08630", "#C9923A"],
  ["#7F6BC4", "#9480D6"],
  ["#C0583F", "#D2705A"],
  ["#8A4F9E", "#9A62B0"],
];
const VARIANTS = [
  { bg: "bg-[#F7F7F4]", fg: "text-[#111210]", line: "border-black/10 text-black/60", file: "black" },
  { bg: "bg-[#111210]", fg: "text-[#F7F7F4]", line: "border-white/10 text-white/60", file: "white" },
  { bg: "bg-[#EAEAE7]", fg: "text-[#353633]", line: "border-black/10 text-black/60", file: "graphite" },
];

export const brandMeta = (lang: Lang): Metadata => pageMeta(lang, "/brand", TEXT[lang].meta);

export function BrandView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  const s = getT(siteText);
  return (
    <>
      <PageHeader {...t.head} />

      <section className="py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader number="01" stacked {...t.construction} />
            <p className="mt-6 max-w-sm leading-relaxed text-fg2">{t.constructionText}</p>
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-line bg-elevated p-10 lg:col-span-8">
            <WolfConstruct size="min(70vw, 360px)" strokeWidth={0.3} duration={2.4} className="text-fg" />
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="02" {...t.mark} />
          <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
            {VARIANTS.map((v, i) => (
              <figure key={v.file} className={cn("overflow-hidden rounded-2xl border border-line", v.bg)}>
                <div className={cn("flex aspect-[4/3] flex-col items-center justify-center gap-8", v.fg)}>
                  <WolfMark size={96} crest />
                  <span className="flex items-center gap-3">
                    <WolfMark size={26} />
                    <Wordmark height={15} />
                  </span>
                </div>
                <figcaption className={cn("flex items-center justify-between gap-3 border-t px-4 py-3 text-[0.8125rem]", v.line)}>
                  {t.variants[i]}
                  <span className="flex gap-3">
                    <a href={`/brand/birya-wolf-${v.file}.svg`} download className="inline-flex items-center gap-1 hover:underline">
                      <Download size={12} /> {t.files[0]}
                    </a>
                    <a href={`/brand/birya-lockup-${v.file}.svg`} download className="inline-flex items-center gap-1 hover:underline">
                      <Download size={12} /> {t.files[1]}
                    </a>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader number="03" stacked {...t.monogram} />
            <p className="mt-6 max-w-sm leading-relaxed text-fg2">{t.monogramText}</p>
          </div>
          <div className="flex flex-wrap items-end gap-8 lg:col-span-8">
            {["light", "pearl", "dark"].map((m) => (
              <a key={m} href={`/brand/birya-monogram-${m}.svg`} download className="group/m text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={`/brand/birya-monogram-${m}.svg`} alt={`BIRYA, ${m}`} width={128} height={128} className="rounded-[30px] border border-line transition-transform duration-500 group-hover/m:-translate-y-1" />
                <span className="mt-3 block text-[0.8125rem] text-muted">SVG ↓</span>
              </a>
            ))}
            <div className="flex items-end gap-5">
              {[64, 32, 16].map((n) => (
                <div key={n} className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src="/brand/birya-favicon.svg" alt="" width={n} height={n} />
                  <span className="mt-2 block text-[0.75rem] text-muted">{n}px</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <SectionHeader number="04" stacked {...t.light} />
            <p className="mt-6 max-w-sm leading-relaxed text-fg2">{t.lightText}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 lg:col-span-8">
            {(["wolf", "hub", "gears", "tubes", "core", "switches"] as const).map((id, i) => (
              <div key={id} className={cn("group/photo relative overflow-hidden rounded-2xl border border-line bg-black", i === 0 ? "col-span-2 row-span-2" : "aspect-[4/3]")}>
                <Photo id={id} sizes={i === 0 ? "(min-width: 1024px) 40vw, 66vw" : "(min-width: 1024px) 20vw, 33vw"} className="group-hover/photo:scale-[1.04]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="05" {...t.colour} />
          <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {PALETTE.map((hex, i) => (
              <li key={hex} className="overflow-hidden rounded-xl border border-line bg-elevated">
                <span className="block aspect-[4/3] border-b border-line" style={{ background: hex }} />
                <span className="block p-3">
                  <span className="block text-[0.875rem] font-medium">{t.names[i]}</span>
                  <span className="block text-[0.75rem] tabular-nums text-muted">{hex}</span>
                  <span className="mt-1.5 block text-[0.75rem] leading-snug text-fg2">{t.roles[i]}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.01em]">{t.data}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-fg2">{t.dataText}</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:col-span-8">
              {DATA.map(([light, dark], i) => (
                <li key={light} className="overflow-hidden rounded-xl border border-line">
                  <span className="flex h-14">
                    <span className="flex-1" style={{ background: light }} />
                    <span className="flex-1" style={{ background: dark }} />
                  </span>
                  <span className="block bg-elevated p-2.5 text-[0.75rem]">
                    <span className="block font-medium">{t.dataNames[i]}</span>
                    <span className="block tabular-nums text-muted">
                      {light} {dark}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="06" {...t.type} />
          <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">
                {lang === "ru" ? "Onest" : "Instrument Sans"} · {t.typeRoles[0]}
              </p>
              <p className="font-display text-7xl font-medium tracking-[-0.04em]">Aa</p>
              <p className="mt-5 font-display text-[1.375rem] font-medium leading-snug tracking-[-0.02em]">{s.tagline}</p>
            </div>
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">Inter · {t.typeRoles[1]}</p>
              <p className="text-7xl font-medium tracking-[-0.03em]">Aa</p>
              <p className="mt-5 leading-relaxed text-fg2">{s.intro}</p>
            </div>
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">IBM Plex Mono · {t.typeRoles[2]}</p>
              <p className="font-mono text-7xl">Aa</p>
              <p className="mt-5 font-mono text-[0.8125rem] leading-6 text-fg2">01 · GET /salesOrders · 50.7</p>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-[0.875rem] leading-relaxed text-muted">{t.typeNote}</p>
        </div>
      </section>
    </>
  );
}
