import type { Lang, Localized } from "@/i18n/config";

const L = (en: string, sl: string, ru: string): Localized<string> => ({ en, sl, ru });

/** Tools the founder works with. A plain string reads the same in every language. */
const categories: Array<{ id: string; name: Localized<string>; items: Array<string | Localized<string>> }> = [
  { id: "erp", name: L("ERP & business", "ERP in poslovanje", "ERP и бизнес"), items: ["Dynamics 365 Business Central", "AL Language", "SAP", L("Enterprise systems", "Poslovni sistemi", "Корпоративные системы")] },
  {
    id: "ai",
    name: L("AI", "UI", "ИИ"),
    items: [L("Large language models", "Veliki jezikovni modeli", "Большие языковые модели"), "MCP", L("AI agents", "Agenti UI", "ИИ-агенты"), L("AI orchestration", "Orkestracija UI", "Оркестрация ИИ")],
  },
  { id: "data", name: L("Data & analytics", "Podatki in analitika", "Данные и аналитика"), items: ["Power BI", "Tableau", "SQL", "DAX", "Power Query", "Excel"] },
  { id: "integration", name: L("Integration", "Integracije", "Интеграции"), items: ["REST API", "OData v4", "JSON", "OAuth 2.0", L("Webhooks", "Webhooki", "Вебхуки")] },
  { id: "dev", name: L("Development", "Razvoj", "Разработка"), items: ["Python", "Next.js", "TypeScript", "JavaScript", "Git", "Azure DevOps"] },
];

export type TechCategory = { id: string; name: string; items: string[] };

export const getTechnologies = (lang: Lang): TechCategory[] =>
  categories.map((c) => ({ id: c.id, name: c.name[lang], items: c.items.map((t) => (typeof t === "string" ? t : t[lang])) }));
