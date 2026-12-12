import { CalendarRange, Gem, Hammer, ScanSearch, UserRound, Wrench } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";

const FEATURES = [
  { icon: Hammer, title: "Decades of Experience", text: "Working on log homes since 1988, from new builds to long-term care." },
  { icon: UserRound, title: "Personalized Service", text: "You work directly with the owner, from the first call to the finished job." },
  { icon: ScanSearch, title: "Attention to Detail", text: "Careful, patient work that respects the character of your home." },
  { icon: Gem, title: "Complete Log Home Solutions", text: "Construction, repair, caulking, staining, and maintenance in one place." },
  { icon: Wrench, title: "Owner-Operated Business", text: "A small company that treats every job like it's my own home." },
  { icon: CalendarRange, title: "Year-Round Property Care", text: "Seasonal snow plowing keeps your property accessible all winter." },
];

export function WhyChoose({ title }: { title: string }) {
  return (
    <section aria-labelledby="why-heading" className="bg-warm-white py-20 lg:py-28">
      <div className="container-site">
        <Reveal>
          <SectionHeading label="Why Choose Us" id="why-heading" title={title} />
        </Reveal>
        <ul className="mt-14 grid overflow-hidden rounded-[10px] border-t border-l border-beige sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title: t, text }, i) => (
            <Reveal as="li" key={t} delay={(i % 3) * 0.08} className="group border-r border-b border-beige bg-warm-white p-8 transition-colors duration-300 hover:bg-white lg:p-10">
              <Icon className="h-10 w-10 text-hemi transition-transform duration-300 group-hover:-translate-y-1" strokeWidth={1.25} aria-hidden="true" />
              <h3 className="mt-6 text-xl font-bold">{t}</h3>
              <p className="mt-3 leading-relaxed text-warm-gray">{text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
