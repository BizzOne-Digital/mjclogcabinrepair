import { Award, Home, Snowflake, Wrench } from "lucide-react";

const ITEMS = [
  { icon: Award, title: "Experience Since 1988", text: "Decades of Hands-On Experience" },
  { icon: Home, title: "All Stages of Construction", text: "From Start to Finish" },
  { icon: Wrench, title: "Log Home Repair & Maintenance", text: "Restore, Protect & Preserve" },
  { icon: Snowflake, title: "Winter Snow Plowing", text: "Seasonal Property Maintenance" },
];

export function TrustBar() {
  return (
    <section id="trust" aria-label="Why homeowners call us" className="texture-dark border-y border-white/5">
      <ul className="container-site grid grid-cols-1 gap-y-6 py-8 min-[480px]:grid-cols-2 lg:grid-cols-4 lg:py-9">
        {ITEMS.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className={`flex items-center gap-4 lg:justify-center lg:px-4 ${i > 0 ? "lg:border-l lg:border-white/15" : ""}`}
          >
            <Icon className="h-9 w-9 shrink-0 text-hemi" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <p className="font-sans text-[0.95rem] font-bold text-white">{title}</p>
              <p className="text-sm text-white/65">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
