import { ArrowRight, Bot, Database, KeyRound, MessagesSquare, Wrench } from "lucide-react";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";

const ICONS = [MessagesSquare, Bot, Wrench, KeyRound, Database];
/** The approved tools: the step that makes it safe. */
const STRONG = 2;

const TEXT = {
  en: {
    note: "{t.note}",
    steps: [
      { title: "Where people ask", text: "A chat window, Microsoft Teams or the ERP itself.", tech: "MCP host", link: "asks the model" },
      { title: "The assistant", text: "Understands the question, picks a tool and writes the answer.", tech: "LLM + MCP client", link: "requests a tool" },
      { title: "Approved tools", text: "A short list of typed tools. Anything that writes data needs your approval.", tech: "MCP server", link: "checks access" },
      { title: "Permission check", text: "A dedicated identity with the least privilege the tools need.", tech: "Microsoft Entra ID", link: "reads data" },
      { title: "Business Central", text: "Standard API endpoints — orders, customers, items.", tech: "API v2.0 · OData v4", link: "" },
    ],
  },
  sl: {
    note: "Model nikoli nima poverilnic in ERP‑ja ne kliče neposredno. Zahteva lahko le orodja, ki jih ponuja strežnik.",
    steps: [
      { title: "Kjer ljudje vprašajo", text: "Okno za klepet, Microsoft Teams ali sam ERP.", tech: "Gostitelj MCP", link: "vpraša model" },
      { title: "Pomočnik", text: "Razume vprašanje, izbere orodje in napiše odgovor.", tech: "LLM + odjemalec MCP", link: "zahteva orodje" },
      { title: "Odobrena orodja", text: "Kratek seznam opisanih orodij. Kar piše podatke, potrebuje vašo odobritev.", tech: "Strežnik MCP", link: "preveri dostop" },
      { title: "Preverjanje pravic", text: "Posebna identiteta z najmanjšimi pravicami, ki jih orodja potrebujejo.", tech: "Microsoft Entra ID", link: "bere podatke" },
      { title: "Business Central", text: "Standardne točke API: naročila, stranke, artikli.", tech: "API v2.0 · OData v4", link: "" },
    ],
  },
  ru: {
    note: "Модель не получает учётных данных и не обращается к ERP напрямую: она может только запросить инструменты, которые предлагает сервер.",
    steps: [
      { title: "Где спрашивают люди", text: "Окно чата, Microsoft Teams или сама ERP.", tech: "Хост MCP", link: "спрашивает модель" },
      { title: "Помощник", text: "Понимает вопрос, выбирает инструмент и пишет ответ.", tech: "LLM + клиент MCP", link: "просит инструмент" },
      { title: "Разрешённые инструменты", text: "Короткий список описанных инструментов. Всё, что меняет данные, требует вашего согласия.", tech: "Сервер MCP", link: "проверяет доступ" },
      { title: "Проверка прав", text: "Отдельная учётная запись с минимальными правами, нужными инструментам.", tech: "Microsoft Entra ID", link: "читает данные" },
      { title: "Business Central", text: "Стандартные точки API: заказы, клиенты, товары.", tech: "API v2.0 · OData v4", link: "" },
    ],
  },
};

/** How an assistant reaches ERP data through MCP — a left-to-right flow that stacks on small screens. */
export function McpDiagram() {
  const t = getT(TEXT);
  return (
    <figure className="rounded-2xl border border-line bg-sunken/50 p-4 sm:p-6">
      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-5 lg:gap-6">
        {t.steps.map((s, i) => {
          const Icon = ICONS[i];
          return (
          <li key={s.title} className="relative flex flex-col lg:flex-row lg:items-stretch">
            <div className={cn("flex flex-1 flex-col rounded-xl border bg-elevated p-4", i === STRONG ? "border-accent/50 shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_12%,transparent)]" : "border-line")}>
              <span className={cn("mb-3 flex size-8 items-center justify-center rounded-lg", i === STRONG ? "bg-accent-fill text-on-accent" : "bg-sunken text-fg2")}>
                <Icon size={16} />
              </span>
              <p className="text-[0.9375rem] font-semibold leading-snug tracking-[-0.01em]">{s.title}</p>
              <p className="mt-1.5 flex-1 text-[0.8125rem] leading-relaxed text-fg2">{s.text}</p>
              <p className="mt-3 text-[0.75rem] text-muted">{s.tech}</p>
            </div>
            {s.link && (
              <div className="flex items-center justify-center gap-2 py-1.5 text-[0.75rem] text-muted lg:w-0 lg:flex-col lg:py-0" aria-hidden>
                <span className="lg:absolute lg:right-0 lg:top-1/2 lg:z-[1] lg:flex lg:size-6 lg:-translate-y-1/2 lg:translate-x-6 lg:items-center lg:justify-center lg:rounded-full lg:border lg:border-line lg:bg-elevated">
                  <ArrowRight size={13} className="rotate-90 lg:rotate-0" />
                </span>
                <span className="lg:hidden">{s.link}</span>
              </div>
            )}
          </li>
          );
        })}
      </ol>
      <figcaption className="mt-5 text-center text-[0.8125rem] text-muted">
        {t.note}
      </figcaption>
    </figure>
  );
}
