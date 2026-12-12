import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";

const STEPS = [
  { n: "01", title: "Get in Touch", text: "Call us or submit your project details." },
  { n: "02", title: "Discuss Your Project", text: "Tell us about your property, requirements, and vision." },
  { n: "03", title: "Receive a Quote", text: "Discuss the scope of work and personalized pricing." },
  { n: "04", title: "Bring Your Vision to Life", text: "Move forward with your agreed construction, repair, or maintenance project." },
];

export function Process() {
  return (
    <section aria-labelledby="process-heading" className="texture-dark py-20 lg:py-28">
      <div className="container-site">
        <Reveal>
          <SectionHeading label="How It Works" id="process-heading" title="A Simple, Personal Process" tone="dark" />
        </Reveal>
        <ol className="relative mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <svg
            className="absolute top-10 right-[12.5%] left-[12.5%] hidden h-2 lg:block"
            preserveAspectRatio="none"
            viewBox="0 0 100 2"
            aria-hidden="true"
          >
            <line x1="0" y1="1" x2="100" y2="1" stroke="#F86A00" strokeOpacity="0.5" strokeWidth="0.4" strokeDasharray="1.2 1.2" vectorEffect="non-scaling-stroke" />
          </svg>
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.1} className="relative text-center">
              <div className="relative mx-auto h-20 w-20">
                <svg viewBox="0 0 80 80" className="absolute inset-0" aria-hidden="true">
                  <circle cx="40" cy="40" r="38" fill="#1C1B19" stroke="#F86A00" strokeWidth="2" />
                  <circle cx="40" cy="40" r="31" fill="none" stroke="#F86A00" strokeOpacity="0.3" strokeWidth="1" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl font-bold text-hemi">{s.n}</span>
              </div>
              <h3 className="mt-6 text-xl font-bold text-warm-white">{s.title}</h3>
              <p className="mx-auto mt-3 max-w-[16rem] leading-relaxed text-white/70">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
