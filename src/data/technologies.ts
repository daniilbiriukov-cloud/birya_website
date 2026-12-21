import type { Lang, Localized } from "@/i18n/config";

/**
 * Technology ecosystem. `level` describes the founder's current practice honestly —
 * it does not claim production-scale delivery by BIRYA. Edit freely.
 */
export type TechLevel = "applied" | "working" | "exploring";
export const TECH_LEVELS: TechLevel[] = ["applied", "working", "exploring"];

const L = (en: string, sl: string, ru: string): Localized<string> => ({ en, sl, ru });
const same = (s: string) => L(s, s, s);

const categories = [
  {
    id: "erp",
    name: L("ERP & business", "ERP in poslovanje", "ERP и бизнес"),
    items: [
      { name: same("Dynamics 365 Business Central"), level: "applied", note: L("Extension development, APIs and integrations.", "Razvoj razširitev, API‑ji in integracije.", "Разработка расширений, API и интеграции.") },
      { name: same("AL Language"), level: "applied", note: L("Tables, pages, codeunits, events, API pages, Job Queue.", "Tabele, strani, codeuniti, dogodki, strani API, Job Queue.", "Таблицы, страницы, codeunit, события, страницы API, Job Queue.") },
      { name: same("SAP"), level: "applied", note: L("As an enterprise data source for analytics and reporting.", "Kot vir podatkov za analitiko in poročanje.", "Как источник данных для аналитики и отчётности.") },
      { name: L("Enterprise systems", "Poslovni sistemi", "Корпоративные системы"), level: "applied", note: L("HRIS, ERP and reporting landscapes in international organisations.", "Kadrovski sistemi, ERP in poročanje v mednarodnih organizacijah.", "Кадровые системы, ERP и отчётность в международных компаниях.") },
    ],
  },
  {
    id: "ai",
    name: L("AI", "Umetna inteligenca", "Искусственный интеллект"),
    items: [
      { name: L("Large language models", "Veliki jezikovni modeli", "Большие языковые модели"), level: "exploring", note: L("Tool calling, structured output, evaluation.", "Klicanje orodij, strukturiran izhod, vrednotenje.", "Вызов инструментов, структурированный ответ, оценка качества.") },
      { name: same("MCP"), level: "exploring", note: L("Model Context Protocol servers exposing enterprise tools.", "Strežniki Model Context Protocol z orodji podjetja.", "Серверы Model Context Protocol с инструментами компании.") },
      { name: L("AI agents", "Agenti UI", "ИИ-агенты"), level: "exploring", note: L("Agent loops with approval gates and audit trails.", "Agentne zanke z odobritvami in revizijsko sledjo.", "Циклы агентов с подтверждениями и журналом действий.") },
      { name: same("Python"), level: "working", note: L("Automation, data processing, MCP servers.", "Avtomatizacija, obdelava podatkov, strežniki MCP.", "Автоматизация, обработка данных, серверы MCP.") },
      { name: L("AI orchestration", "Orkestracija UI", "Оркестрация ИИ"), level: "exploring", note: L("Multi-step and multi-agent workflow design.", "Zasnova večstopenjskih in večagentnih tokov.", "Проектирование многошаговых и многоагентных процессов.") },
    ],
  },
  {
    id: "data",
    name: L("Data & analytics", "Podatki in analitika", "Данные и аналитика"),
    items: [
      { name: same("Power BI"), level: "applied", note: L("Executive dashboards and analytical reporting.", "Nadzorne plošče za vodstvo in analitično poročanje.", "Дашборды для руководства и аналитическая отчётность.") },
      { name: same("Tableau"), level: "applied", note: L("Analytical dashboards and visual exploration.", "Analitične plošče in vizualno raziskovanje.", "Аналитические дашборды и визуальный анализ.") },
      { name: same("SQL"), level: "working", note: L("Querying, transformation and modelling.", "Poizvedbe, preoblikovanje in modeliranje.", "Запросы, преобразования и моделирование.") },
      { name: same("DAX"), level: "applied", note: L("Measures, time intelligence, KPI definitions.", "Mere, časovna inteligenca, definicije KPI.", "Меры, анализ по времени, определения KPI.") },
      { name: same("Power Query"), level: "applied", note: L("Data preparation and conformance.", "Priprava in poenotenje podatkov.", "Подготовка и приведение данных к общему виду.") },
      { name: same("Excel"), level: "applied", note: L("Modelling, analysis and reporting tools.", "Modeli, analize in orodja za poročanje.", "Модели, анализ и инструменты отчётности.") },
    ],
  },
  {
    id: "integration",
    name: L("Integration", "Integracije", "Интеграции"),
    items: [
      { name: same("REST API"), level: "applied", note: L("Designing and consuming service APIs.", "Načrtovanje in uporaba API‑jev.", "Проектирование и использование API.") },
      { name: same("OData v4"), level: "applied", note: L("Business Central standard and custom API pages.", "Standardne in lastne strani API v Business Centralu.", "Стандартные и собственные страницы API в Business Central.") },
      { name: same("JSON"), level: "applied", note: L("Payload design, parsing and validation in AL and Python.", "Zasnova, branje in preverjanje sporočil v AL in Pythonu.", "Структура, разбор и проверка сообщений на AL и Python.") },
      { name: same("OAuth 2.0"), level: "working", note: L("Client credentials with Microsoft Entra ID.", "Client credentials z Microsoft Entra ID.", "Client credentials через Microsoft Entra ID.") },
      { name: L("Webhooks", "Webhooki", "Вебхуки"), level: "working", note: L("Event delivery, verification and idempotency.", "Dostava dogodkov, preverjanje in idempotentnost.", "Доставка событий, проверка подписи и идемпотентность.") },
    ],
  },
  {
    id: "dev",
    name: L("Development", "Razvoj", "Разработка"),
    items: [
      { name: same("TypeScript"), level: "working", note: L("This website, prototypes and tooling.", "To spletno mesto, prototipi in orodja.", "Этот сайт, прототипы и инструменты.") },
      { name: same("JavaScript"), level: "working", note: L("Front-end interaction and visualisation.", "Interakcije in vizualizacije v brskalniku.", "Интерактив и визуализация в браузере.") },
      { name: same("Python"), level: "working", note: L("Scripts, services and data tooling.", "Skripte, storitve in podatkovna orodja.", "Скрипты, сервисы и инструменты для данных.") },
      { name: same("Git"), level: "applied", note: L("Version control for extensions and projects.", "Nadzor različic za razširitve in projekte.", "Контроль версий расширений и проектов.") },
      { name: same("Azure DevOps"), level: "working", note: L("Repositories, boards and pipelines for AL projects.", "Repozitoriji, table in cevovodi za projekte AL.", "Репозитории, доски и конвейеры для проектов на AL.") },
    ],
  },
] satisfies Array<{ id: string; name: Localized<string>; items: Array<{ name: Localized<string>; level: TechLevel; note: Localized<string> }> }>;

export type TechCategory = { id: string; name: string; items: Array<{ name: string; level: TechLevel; note: string }> };

export const getTechnologies = (lang: Lang): TechCategory[] =>
  categories.map((c) => ({ id: c.id, name: c.name[lang], items: c.items.map((t) => ({ name: t.name[lang], level: t.level, note: t.note[lang] })) }));
