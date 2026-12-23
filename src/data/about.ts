import type { Localized } from "@/i18n/config";

type About = {
  bio: string[];
  expertiseLabel: string;
  expertise: Array<{ title: string; text: string }>;
  educationLabel: string;
  education: { institution: string; degree: string; specialization: string };
  quote: string;
  quoteNote: string;
  more: string;
  portraitAlt: string;
};

export const about: Localized<About> = {
  en: {
    bio: [
      "I am Daniil Biriukov. I work at the intersection of enterprise systems, data analytics and intelligent automation.",
      "My experience combines enterprise HR analytics, business intelligence, ERP development and systems integration.",
      "I have worked with international business stakeholders, supporting analytical processes and executive decision-making through data-driven reporting and business intelligence.",
      "Alongside my analytics work, I develop solutions within the Microsoft Dynamics 365 Business Central ecosystem, focusing on AL development, API integrations, data processing and workflow automation.",
      "I bring AI into the daily work of companies: AI agents, MCP-based integrations and process automation.",
      "I believe the most valuable technology is not the most complicated technology. It is the technology that makes complex business operations simpler, more connected and more intelligent.",
    ],
    expertiseLabel: "Areas of expertise",
    expertise: [
      { title: "Enterprise analytics", text: "HR and business analytics for international stakeholders — from preparing the data to executive dashboards." },
      { title: "ERP development", text: "Extending Microsoft Dynamics 365 Business Central with AL: features, data imports, APIs and automation." },
      { title: "Systems integration", text: "Connecting business applications through APIs so information moves reliably between them." },
      { title: "Applied AI", text: "Building AI assistants and MCP-based integrations that work safely inside real business systems." },
    ],
    educationLabel: "Education",
    education: { institution: "University of Maribor — Faculty of Economics and Business", degree: "Master's degree: Economic and Business Sciences", specialization: "Specialisation: Information Systems and E-Business Management" },
    quote: "“I am interested in the space where business complexity meets technical possibility.”",
    quoteNote: "Understand the system. Identify the friction. Engineer a better way.",
    more: "Read the full story",
    portraitAlt: "Portrait of Daniil Biriukov",
  },
  sl: {
    bio: [
      "Sem Daniil Biriukov. Delam na stičišču poslovnih informacijskih sistemov, podatkovne analitike in pametne avtomatizacije.",
      "Moje izkušnje združujejo kadrovsko analitiko v velikih podjetjih, poslovno inteligenco, razvoj ERP in integracijo sistemov.",
      "Sodeloval sem z mednarodnimi poslovnimi deležniki ter s poročanjem in poslovno inteligenco podpiral analitične procese in odločitve vodstva.",
      "Poleg analitike razvijam rešitve v okolju Microsoft Dynamics 365 Business Central, predvsem razvoj v jeziku AL, integracije API, obdelavo podatkov in avtomatizacijo delovnih tokov.",
      "Umetno inteligenco uvajam v vsakdanje delo podjetij: agenti UI, integracije na osnovi MCP in avtomatizacija procesov.",
      "Verjamem, da najdragocenejša tehnologija ni najbolj zapletena. Je tista, zaradi katere zapleteno poslovanje postane preprostejše, bolj povezano in pametnejše.",
    ],
    expertiseLabel: "Področja dela",
    expertise: [
      { title: "Poslovna analitika", text: "Kadrovska in poslovna analitika za mednarodne deležnike, od priprave podatkov do nadzornih plošč za vodstvo." },
      { title: "Razvoj ERP", text: "Razširitve za Microsoft Dynamics 365 Business Central v jeziku AL: funkcije, uvozi podatkov, API‑ji in avtomatizacija." },
      { title: "Integracija sistemov", text: "Povezovanje poslovnih aplikacij prek API‑jev, da podatki med njimi zanesljivo potujejo." },
      { title: "Uporabna UI", text: "Razvoj pomočnikov z UI in integracij MCP, ki varno delujejo znotraj resničnih poslovnih sistemov." },
    ],
    educationLabel: "Izobrazba",
    education: { institution: "Univerza v Mariboru, Ekonomsko-poslovna fakulteta", degree: "Magistrski študij: Ekonomske in poslovne vede", specialization: "Smer: Informatika in upravljanje e-poslovanja" },
    quote: "»Zanima me prostor, kjer se zapletenost poslovanja sreča s tehničnimi možnostmi.«",
    quoteNote: "Razumeti sistem. Najti, kje se zatika. Zgraditi boljšo pot.",
    more: "Preberite celotno zgodbo",
    portraitAlt: "Portret: Daniil Biriukov",
  },
  ru: {
    bio: [
      "Меня зовут Даниил Бирюков. Я работаю на стыке корпоративных систем, анализа данных и умной автоматизации.",
      "Мой опыт объединяет HR-аналитику в крупных компаниях, бизнес-аналитику, разработку ERP и интеграцию систем.",
      "Я работал с международными бизнес-заказчиками: с помощью отчётности и бизнес-аналитики поддерживал аналитические процессы и решения руководства.",
      "Помимо аналитики я разрабатываю решения в экосистеме Microsoft Dynamics 365 Business Central: разработка на AL, интеграции через API, обработка данных и автоматизация процессов.",
      "Я внедряю ИИ в повседневную работу компаний: ИИ-агенты, интеграции на основе MCP и автоматизация процессов.",
      "Я убеждён, что самая ценная технология не самая сложная. Это та, что делает сложную работу бизнеса проще, связнее и умнее.",
    ],
    expertiseLabel: "Направления работы",
    expertise: [
      { title: "Корпоративная аналитика", text: "HR- и бизнес-аналитика для международных заказчиков: от подготовки данных до дашбордов для руководства." },
      { title: "Разработка ERP", text: "Расширения для Microsoft Dynamics 365 Business Central на языке AL: функции, загрузка данных, API и автоматизация." },
      { title: "Интеграция систем", text: "Связываю бизнес-приложения через API, чтобы данные надёжно переходили между ними." },
      { title: "Прикладной ИИ", text: "Создаю ИИ-помощников и интеграции на MCP, которые безопасно работают внутри реальных бизнес-систем." },
    ],
    educationLabel: "Образование",
    education: { institution: "Мариборский университет, факультет экономики и бизнеса", degree: "Магистратура: экономические и бизнес-науки", specialization: "Специализация: информационные системы и управление электронным бизнесом" },
    quote: "«Мне интересно то место, где сложность бизнеса встречается с возможностями техники».",
    quoteNote: "Понять систему. Найти, где она буксует. Построить лучший путь.",
    more: "Прочитать всю историю",
    portraitAlt: "Портрет: Даниил Бирюков",
  },
};
