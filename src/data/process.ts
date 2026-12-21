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
    { title: "Think in systems", text: "Every request sits inside a landscape of data, people and software. We understand the whole before changing a part." },
    { title: "Engineer with purpose", text: "Technology is only valuable when it solves something. Every component has to earn its place." },
    { title: "Automate intelligently", text: "Automate the repetitive, keep people on the judgement calls, and make every automated decision explainable." },
  ],
  sl: [
    { title: "Misliti v sistemih", text: "Vsaka zahteva je del okolja iz podatkov, ljudi in programov. Najprej razumemo celoto, šele nato spremenimo del." },
    { title: "Graditi z namenom", text: "Tehnologija ima vrednost le, kadar nekaj reši. Vsak sestavni del si mora svoje mesto zaslužiti." },
    { title: "Avtomatizirati s premislekom", text: "Ponavljajoče se delo avtomatiziramo, presojo pustimo ljudem in vsako samodejno odločitev znamo pojasniti." },
  ],
  ru: [
    { title: "Мыслить системами", text: "Любая задача живёт среди данных, людей и программ. Сначала мы понимаем целое, и только потом меняем часть." },
    { title: "Строить со смыслом", text: "Технология ценна, только когда что-то решает. Каждая деталь должна заслужить своё место." },
    { title: "Автоматизировать с умом", text: "Повторяющееся автоматизируем, решения оставляем людям, а каждое автоматическое решение можем объяснить." },
  ],
};
export const getPrinciples = (lang: keyof typeof principleTexts) => principleTexts[lang].map((p, i) => ({ ...p, photo: principlePhotos[i] }));
