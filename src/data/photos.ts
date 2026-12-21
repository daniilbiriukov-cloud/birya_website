import type { Localized } from "@/i18n/config";

/**
 * Pictures of the site: one series of still lifes, modelled and rendered for BIRYA (no stock, no people).
 * Always the same studio: graphite, metal and one green part, lit by the soft ribbon of light from the backdrop.
 */
export type PhotoId = "intake" | "key" | "bars" | "hub" | "gate" | "layers" | "core" | "modules" | "connector" | "assemble" | "papers" | "network" | "gears" | "switches" | "wolf" | "tubes";

type Photo = { alt: Localized<string>; focus?: string };

export const photos: Record<PhotoId, Photo> = {
  intake: { alt: { en: "Cards sliding one after another into the slot of a graphite block", sl: "Kartice, ki druga za drugo drsijo v režo grafitnega bloka", ru: "Карточки одна за другой входят в прорезь графитового блока" } },
  key: { alt: { en: "A dark keyboard with a single green key", sl: "Temna tipkovnica z eno samo zeleno tipko", ru: "Тёмная клавиатура с единственной зелёной клавишей" } },
  bars: { alt: { en: "Rising graphite columns, the last one of green glass, with a steel line above them", sl: "Naraščajoči grafitni stebri, zadnji iz zelenega stekla, nad njimi jeklena črta", ru: "Растущие графитовые столбцы, последний из зелёного стекла, над ними стальная линия" } },
  hub: { alt: { en: "A central cube connected by metal lines to six smaller cubes", sl: "Osrednja kocka, s kovinskimi linijami povezana s šestimi manjšimi", ru: "Центральный куб, соединённый металлическими линиями с шестью малыми" } },
  gate: { alt: { en: "Loose sheets passing through a green ring and leaving in a straight line", sl: "Razmetani listi gredo skozi zelen obroč in ga zapustijo v ravni vrsti", ru: "Разрозненные листы проходят сквозь зелёное кольцо и выходят ровным рядом" } },
  layers: { alt: { en: "A stack of discs with one layer of green glass", sl: "Sklad plošč z eno plastjo iz zelenega stekla", ru: "Стопка дисков с одним слоем из зелёного стекла" } },
  core: { alt: { en: "A green sphere held inside a steel frame", sl: "Zelena krogla v jeklenem okvirju", ru: "Зелёная сфера внутри стального каркаса" } },
  modules: { alt: { en: "A green cube sliding into the gap of a larger block", sl: "Zelena kocka drsi v prazno mesto večjega bloka", ru: "Зелёный куб встаёт в пустое место большого блока" } },
  connector: { alt: { en: "Two halves of a connector just before they meet", sl: "Polovici konektorja tik pred stikom", ru: "Две половины разъёма за мгновение до соединения" } },
  assemble: { alt: { en: "Scattered cubes coming together into one", sl: "Razpršene kocke, ki se sestavljajo v eno", ru: "Разлетевшиеся кубики собираются в один куб" }, focus: "58% 50%" },
  papers: { alt: { en: "A tall leaning pile of paper", sl: "Visok, nagnjen kup papirja", ru: "Высокая накренившаяся стопка бумаг" } },
  network: { alt: { en: "Spheres joined by rods around a green centre", sl: "Krogle, s palicami povezane okoli zelenega središča", ru: "Сферы, соединённые стержнями вокруг зелёного центра" } },
  gears: { alt: { en: "Three meshing gears, one of them green", sl: "Trije zobniki v ubiranju, eden je zelen", ru: "Три сцепленные шестерни, одна из них зелёная" } },
  switches: { alt: { en: "A row of switches, one of them on", sl: "Vrsta stikal, eno je vklopljeno", ru: "Ряд переключателей, один из них включён" } },
  wolf: { alt: { en: "The BIRYA wolf cut from metal", sl: "Volk znamke BIRYA, izrezan iz kovine", ru: "Волк BIRYA, вырезанный из металла" }, focus: "60% 45%" },
  tubes: { alt: { en: "Metal lines running side by side, one of them green", sl: "Kovinske linije, ki tečejo druga ob drugi, ena je zelena", ru: "Металлические линии рядом друг с другом, одна зелёная" } },
};

/** Which picture goes with which case study (by demo) and article (by slug). */
export const projectPhoto = { import: "intake", assistant: "key", dashboard: "bars", ecosystem: "hub", workflow: "gate", pipeline: "layers" } as const satisfies Record<string, PhotoId>;

const articlePhoto: Record<string, PhotoId> = {
  "why-ai-agents-need-more-than-an-llm": "core",
  "business-central-beyond-traditional-erp-development": "modules",
  "connecting-the-enterprise-apis": "connector",
  "from-fragmented-data-to-executive-intelligence": "assemble",
  "hidden-cost-of-manual-business-processes": "papers",
};
/** New articles get the lines until a picture is chosen for them. */
export const photoForArticle = (slug: string): PhotoId => articlePhoto[slug] ?? "tubes";
