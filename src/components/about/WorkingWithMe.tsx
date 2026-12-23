import { Reveal } from "@/components/ui/Reveal";
import { getT } from "@/i18n/server";

const TEXT = {
  en: [
    { title: "First I ask, then I suggest", text: "Tell me how your working day goes, which programs you use and what annoys you. Only then do I say what I would change." },
    { title: "I speak plainly", text: "No jargon. You should understand what I’m building, why you need it and what it changes for you." },
    { title: "You see it early", text: "I work in small steps and show each one. If something isn’t right, you can say so while it is still easy to change." },
  ],
  sl: [
    { title: "Najprej vprašam, potem predlagam", text: "Povejte mi, kako poteka vaš delovni dan, katere programe uporabljate in kaj vas moti. Šele nato povem, kaj bi spremenil." },
    { title: "Govorim preprosto", text: "Brez strokovnega žargona. Razumeti morate, kaj gradim, zakaj to potrebujete in kaj se bo za vas spremenilo." },
    { title: "Rezultat vidite zgodaj", text: "Delam v majhnih korakih in vsakega pokažem. Če kaj ni prav, to poveste, dokler je še lahko popraviti." },
  ],
  ru: [
    { title: "Сначала спрашиваю, потом предлагаю", text: "Расскажите, как проходит ваш рабочий день, какими программами вы пользуетесь и что вас раздражает. Только после этого я скажу, что бы изменил." },
    { title: "Говорю простыми словами", text: "Без сложных терминов. Вам должно быть понятно, что я делаю, зачем это нужно и что для вас изменится." },
    { title: "Показываю результат рано", text: "Работаю небольшими шагами и показываю каждый. Если что-то не так, вы скажете об этом, пока это ещё легко поправить." },
  ],
};

/** What a client can expect from the founder. The home page has the company's principles instead (Philosophy). */
export function WorkingWithMe() {
  return (
    <ol className="border-t border-line">
      {getT(TEXT).map((p, i) => (
        <Reveal as="li" key={p.title} delay={i * 0.06} className="grid grid-cols-1 gap-3 border-b border-line py-8 md:grid-cols-12 md:gap-8 md:py-10">
          <h3 className="font-display text-[clamp(1.4rem,2.2vw,1.85rem)] font-medium leading-snug tracking-[-0.02em] md:col-span-5">{p.title}</h3>
          <p className="max-w-[56ch] text-[1.0625rem] leading-relaxed text-fg2 md:col-span-7">{p.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
