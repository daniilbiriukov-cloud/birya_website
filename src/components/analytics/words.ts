import type { Localized } from "@/i18n/config";
import type { CostId, RegionId, UnitId } from "./business-data";

/** Labels of the "Business Performance Overview" demo. */
type Words = {
  months: string[];
  quarter: (n: number) => string;
  regions: Record<RegionId, string>;
  units: Record<UnitId, string>;
  costs: Record<CostId, string>;
  title: string; subtitle: string; badge: string; footer: string;
  period: string; from: string; to: string; region: string; allRegions: string; granularity: string; compare: string; reset: string;
  presets: Record<"fy" | "h1" | "h2" | "q4" | "custom", string>;
  monthly: string; quarterly: string; vsYear: string; vsPeriod: string; vsYearShort: string; vsPeriodShort: string; vsTarget: string; prevYearShort: string; prevPeriodShort: string;
  showing: string; comparedWith: string; useTable: string;
  revenue: string; totalRevenue: string; opCosts: string; costsShort: string; grossMargin: string; opMargin: string; opMarginShort: string; growth: string; yoyGrowth: string;
  revenuePerformance: string; target: string; actual: string; previousYear: string;
  byRegion: string; byRegionHint: string; share: string;
  costStructure: string; costHint: string; total: string; ofTotal: (share: string) => string;
  profitability: string; forPeriod: (gm: string, om: string) => string; average: string; averageShort: (v: string) => string; change: string;
  operational: string; operationalHint: string; rows: string; byUnit: string; byUnitRegion: string; filterRows: string; filterPlaceholder: string; unit: string; filtered: string; noMatch: (q: string) => string;
};

export const WORDS: Localized<Words> = {
  en: {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], quarter: (n) => `Q${n}`,
    regions: { europe: "Europe", americas: "Americas", apac: "Asia-Pacific" },
    units: { engineering: "Engineering Services", software: "Software & Platforms", managed: "Managed Services", advisory: "Advisory" },
    costs: { cos: "Cost of sales", people: "Personnel", tech: "Technology", sales: "Sales & marketing", admin: "Facilities & admin" },
    title: "Business Performance Overview", subtitle: "Meridian Group (fictional company) · FY 2026 · EUR", badge: "Prototype · fictional data",
    footer: "Definitions: gross margin = (revenue − cost of sales) ÷ revenue · operating costs = cost of sales + personnel + technology + sales & marketing + facilities & admin · operating margin = (revenue − operating costs) ÷ revenue · target = annual budget phased by month. All figures are generated sample data.",
    period: "Period", from: "From", to: "to", region: "Region", allRegions: "All regions", granularity: "Level of detail", compare: "Compare with", reset: "Reset",
    presets: { fy: "This year", h1: "First half", h2: "Last 6 months", q4: "Last quarter", custom: "Custom" },
    monthly: "Monthly", quarterly: "Quarterly", vsYear: "vs previous year", vsPeriod: "vs previous period", vsYearShort: "vs PY", vsPeriodShort: "vs PP", vsTarget: "vs target", prevYearShort: "Prev. year", prevPeriodShort: "Prev. period",
    showing: "Showing", comparedWith: "compared with", useTable: "Use the table view for exact values.",
    revenue: "Revenue", totalRevenue: "Total revenue", opCosts: "Operating costs", costsShort: "Costs", grossMargin: "Gross margin", opMargin: "Operating margin", opMarginShort: "Op. margin", growth: "Growth", yoyGrowth: "YoY revenue growth",
    revenuePerformance: "Revenue performance", target: "Target", actual: "Actual", previousYear: "Previous year",
    byRegion: "Revenue by region", byRegionHint: "Select a region to filter the whole dashboard", share: "Share",
    costStructure: "Cost structure", costHint: "Operating costs by category", total: "Total", ofTotal: (s) => `${s} of total`,
    profitability: "Profitability trend", forPeriod: (gm, om) => `Gross margin ${gm} for the period · operating margin ${om}`, average: "Period average", averageShort: (v) => `Avg ${v}`, change: "Change",
    operational: "Operational performance", operationalHint: "Business units · operating margin and revenue growth", rows: "Rows", byUnit: "By unit", byUnitRegion: "Unit × region", filterRows: "Filter rows", filterPlaceholder: "Filter units or regions", unit: "Business unit", filtered: "filtered", noMatch: (q) => `No business units match “${q}”.`,
  },
  sl: {
    months: ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"], quarter: (n) => `Q${n}`,
    regions: { europe: "Evropa", americas: "Ameriki", apac: "Azija in Pacifik" },
    units: { engineering: "Inženirske storitve", software: "Programska oprema", managed: "Upravljane storitve", advisory: "Svetovanje" },
    costs: { cos: "Stroški prodaje", people: "Zaposleni", tech: "Tehnologija", sales: "Prodaja in trženje", admin: "Prostori in uprava" },
    title: "Pregled poslovanja", subtitle: "Meridian Group (izmišljeno podjetje) · leto 2026 · EUR", badge: "Prototip, izmišljeni podatki",
    footer: "Definicije: bruto marža = (prihodki − stroški prodaje) ÷ prihodki · stroški poslovanja = stroški prodaje + zaposleni + tehnologija + prodaja in trženje + prostori in uprava · poslovna marža = (prihodki − stroški poslovanja) ÷ prihodki · cilj = letni proračun, razdeljen po mesecih. Vse številke so ustvarjeni vzorčni podatki.",
    period: "Obdobje", from: "Od", to: "do", region: "Regija", allRegions: "Vse regije", granularity: "Podrobnost", compare: "Primerjava", reset: "Ponastavi",
    presets: { fy: "Letos", h1: "Prvo polletje", h2: "Zadnjih 6 mesecev", q4: "Zadnje četrtletje", custom: "Po meri" },
    monthly: "Mesečno", quarterly: "Četrtletno", vsYear: "glede na lani", vsPeriod: "glede na prejšnje obdobje", vsYearShort: "na lani", vsPeriodShort: "na prej", vsTarget: "glede na cilj", prevYearShort: "Lani", prevPeriodShort: "Prej",
    showing: "Prikazano", comparedWith: "v primerjavi z", useTable: "Za natančne vrednosti uporabite tabelo.",
    revenue: "Prihodki", totalRevenue: "Skupni prihodki", opCosts: "Stroški poslovanja", costsShort: "Stroški", grossMargin: "Bruto marža", opMargin: "Poslovna marža", opMarginShort: "Posl. marža", growth: "Rast", yoyGrowth: "Letna rast prihodkov",
    revenuePerformance: "Gibanje prihodkov", target: "Cilj", actual: "Dejansko", previousYear: "Lani",
    byRegion: "Prihodki po regijah", byRegionHint: "Izberite regijo in filtrirajte celotno ploščo", share: "Delež",
    costStructure: "Struktura stroškov", costHint: "Stroški poslovanja po vrstah", total: "Skupaj", ofTotal: (s) => `${s} vseh`,
    profitability: "Gibanje dobičkonosnosti", forPeriod: (gm, om) => `Bruto marža obdobja ${gm} · poslovna marža ${om}`, average: "Povprečje obdobja", averageShort: (v) => `Povp. ${v}`, change: "Sprememba",
    operational: "Uspešnost enot", operationalHint: "Poslovne enote · poslovna marža in rast prihodkov", rows: "Vrstice", byUnit: "Po enotah", byUnitRegion: "Enota × regija", filterRows: "Filtriranje vrstic", filterPlaceholder: "Išči enote ali regije", unit: "Poslovna enota", filtered: "filtrirano", noMatch: (q) => `Nobena enota ne ustreza iskanju »${q}«.`,
  },
  ru: {
    months: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"], quarter: (n) => `${n} кв.`,
    regions: { europe: "Европа", americas: "Америка", apac: "Азия и Океания" },
    units: { engineering: "Инженерные услуги", software: "ПО и платформы", managed: "Сопровождение", advisory: "Консалтинг" },
    costs: { cos: "Себестоимость", people: "Персонал", tech: "Технологии", sales: "Продажи и маркетинг", admin: "Офис и управление" },
    title: "Обзор показателей бизнеса", subtitle: "Meridian Group (вымышленная компания) · 2026 год · EUR", badge: "Прототип, вымышленные данные",
    footer: "Определения: валовая маржа = (выручка − себестоимость) ÷ выручка · операционные затраты = себестоимость + персонал + технологии + продажи и маркетинг + офис и управление · операционная маржа = (выручка − операционные затраты) ÷ выручка · план = годовой бюджет, разбитый по месяцам. Все цифры сгенерированы для примера.",
    period: "Период", from: "С", to: "по", region: "Регион", allRegions: "Все регионы", granularity: "Детализация", compare: "Сравнение", reset: "Сбросить",
    presets: { fy: "Этот год", h1: "Полугодие", h2: "6 месяцев", q4: "Квартал", custom: "Свой период" },
    monthly: "По месяцам", quarterly: "По кварталам", vsYear: "к прошлому году", vsPeriod: "к прошлому периоду", vsYearShort: "к году", vsPeriodShort: "к пер.", vsTarget: "к плану", prevYearShort: "Год назад", prevPeriodShort: "Ранее",
    showing: "Показано", comparedWith: "сравнение с", useTable: "Точные значения смотрите в таблице.",
    revenue: "Выручка", totalRevenue: "Общая выручка", opCosts: "Операционные затраты", costsShort: "Затраты", grossMargin: "Валовая маржа", opMargin: "Операционная маржа", opMarginShort: "Опер. маржа", growth: "Рост", yoyGrowth: "Рост выручки за год",
    revenuePerformance: "Динамика выручки", target: "План", actual: "Факт", previousYear: "Прошлый год",
    byRegion: "Выручка по регионам", byRegionHint: "Выберите регион, чтобы отфильтровать весь дашборд", share: "Доля",
    costStructure: "Структура затрат", costHint: "Операционные затраты по видам", total: "Всего", ofTotal: (s) => `${s} от всех`,
    profitability: "Динамика рентабельности", forPeriod: (gm, om) => `Валовая маржа за период ${gm} · операционная ${om}`, average: "Среднее за период", averageShort: (v) => `Сред. ${v}`, change: "Изменение",
    operational: "Показатели подразделений", operationalHint: "Подразделения · операционная маржа и рост выручки", rows: "Строки", byUnit: "По подразделениям", byUnitRegion: "С регионами", filterRows: "Фильтр строк", filterPlaceholder: "Подразделение или регион", unit: "Подразделение", filtered: "по фильтру", noMatch: (q) => `Нет подразделений по запросу «${q}».`,
  },
};
