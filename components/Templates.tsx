import { ALLOW_VISITOR_THEME_SWITCH } from "@/lib/themes";
import { SectionHeading } from "./SectionHeading";
import { TemplateCards } from "./TemplateCards";

export function Templates() {
  if (!ALLOW_VISITOR_THEME_SWITCH) return null;
  return (
    <section id="templates" aria-labelledby="templates-title" className="section-y cv-auto">
      <div className="container-x">
        <SectionHeading id="templates-title" kicker="Pick a vibe" title="Four templates, one portfolio"
          intro="Each template changes the palette, type, layout and 3D scene. Pick one and the whole site switches." />
        <TemplateCards />
      </div>
    </section>
  );
}
