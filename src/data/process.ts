import type { Localized } from "@/i18n/config";
import type { PhotoId } from "./photos";

export const processSteps: Localized<Array<{ title: string; text: string; output: string }>> = {
  en: [
    { title: "Discover", text: "Understand the business, its requirements and the systems already in place.", output: "a clear problem statement and a map of your systems" },
    { title: "Architect", text: "Design the solution and how it connects to everything around it.", output: "an architecture you can review before anything is built" },
    { title: "Engineer", text: "Build the system, integration or intelligent workflow in small, visible steps.", output: "working increments you can try early" },
    { title: "Validate", text: "Test thoroughly — data quality, security and reliability included.", output: "evidence that it works, not just a promise" },
    { title: "Deploy", text: "Go live carefully and document how everything works.", output: "a running solution and documentation your team can use" },
    { title: "Evolve", text: "Monitor, measure and improve as the business changes.", output: "measured outcomes and a clear backlog" },
  ],
  sl: [
    { title: "Spoznamo", text: "Razumemo poslovanje, zahteve in sisteme, ki jih že uporabljate.", output: "jasen opis problema in zemljevid vaših sistemov" },
    { title: "Zasnujemo", text: "Načrtujemo rešitev in njene povezave z vsem okoli nje.", output: "arhitekturo, ki jo pregledate, preden se kar koli zgradi" },
    { title: "Zgradimo", text: "Sistem, integracijo ali pameten proces gradimo v majhnih, vidnih korakih.", output: "delujoče dele, ki jih lahko zgodaj preizkusite" },
    { title: "Preverimo", text: "Temeljito testiramo, tudi kakovost podatkov, varnost in zanesljivost.", output: "dokaz, da deluje, ne le obljube" },
    { title: "Zaženemo", text: "Previdno preidemo v živo in opišemo, kako vse deluje.", output: "delujočo rešitev in dokumentacijo za vašo ekipo" },
    { title: "Razvijamo", text: "Spremljamo, merimo in izboljšujemo, ko se poslovanje spreminja.", output: "izmerjene rezultate in jasen seznam naslednjih korakov" },
  ],
  ru: [
    { title: "Изучаем", text: "Разбираемся в бизнесе, требованиях и системах, которые уже работают.", output: "чёткое описание задачи и карту ваших систем" },
    { title: "Проектируем", text: "Продумываем решение и его связи со всем, что вокруг.", output: "архитектуру, которую можно оценить до начала работ" },
    { title: "Создаём", text: "Строим систему, интеграцию или умный процесс небольшими заметными шагами.", output: "рабочие части, которые можно попробовать рано" },
    { title: "Проверяем", text: "Тщательно тестируем, включая качество данных, безопасность и надёжность.", output: "доказательство, что всё работает, а не обещание" },
    { title: "Запускаем", text: "Аккуратно выходим в работу и описываем, как всё устроено.", output: "работающее решение и документацию для вашей команды" },
    { title: "Развиваем", text: "Наблюдаем, измеряем и улучшаем вместе с изменениями в бизнесе.", output: "измеренный результат и понятный план дальше" },
  ],
};

const principlePhotos: PhotoId[] = ["network", "gears", "switches"];
const principleTexts: Localized<Array<{ title: string; text: string }>> = {
  en: [
    { title: "We look at the whole picture", text: "Before we change anything, we find out what it touches: which programs, which data, which people. So fixing one thing doesn’t break another." },
    { title: "We build only what you need", text: "Technology should solve a real problem. If a simple fix is enough, we don’t build a big system." },
    { title: "Routine for machines, decisions for people", text: "The program copies, checks and sorts. The important decisions stay with you, and you can always see why the system did what it did." },
  ],
  sl: [
    { title: "Pogledamo celotno sliko", text: "Preden karkoli spremenimo, ugotovimo, na kaj vse to vpliva: na katere programe, podatke in ljudi. Tako popravilo na enem mestu ne pokvari drugega." },
    { title: "Naredimo samo, kar potrebujete", text: "Tehnologija mora rešiti resničen problem. Če zadostuje preprost popravek, ne gradimo velikega sistema." },
    { title: "Rutina strojem, odločitve ljudem", text: "Program prepisuje, preverja in razvršča. Pomembne odločitve ostanejo vam, vedno pa lahko vidite, zakaj je sistem nekaj naredil." },
  ],
  ru: [
    { title: "Смотрим на картину целиком", text: "Прежде чем что-то менять, выясняем, что это затронет: какие программы, какие данные, каких людей. Тогда, починив одно, мы не сломаем другое." },
    { title: "Делаем только то, что нужно", text: "Технология должна решать реальную проблему. Если хватает простого решения, мы не строим большую систему." },
    { title: "Рутину машинам, решения людям", text: "Программа переносит, проверяет и сортирует. Важные решения остаются за вами, и всегда видно, почему система поступила именно так." },
  ],
};
export const getPrinciples = (lang: keyof typeof principleTexts) => principleTexts[lang].map((p, i) => ({ ...p, photo: principlePhotos[i] }));
