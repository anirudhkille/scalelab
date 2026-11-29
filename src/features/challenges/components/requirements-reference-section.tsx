import { Badge } from "@/shared/ui/badge";
import { COMPONENT_CATALOG } from "@/features/architecture";

import type { Challenge } from "../schema";

type RequirementsReferenceSectionProps = {
  readonly allowedComponents: Challenge["allowedComponents"];
  readonly learningGoals: Challenge["learningGoals"];
};

export function RequirementsReferenceSection({
  allowedComponents,
  learningGoals,
}: RequirementsReferenceSectionProps) {
  return (
    <>
      <section>
        <h3 className="text-xs font-semibold tracking-wider uppercase">Allowed components</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {allowedComponents.map((kind) => (
            <Badge key={kind} variant="secondary" className="font-normal">
              {COMPONENT_CATALOG[kind].label}
            </Badge>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xs font-semibold tracking-wider uppercase">You will learn</h3>
        <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          {learningGoals.map((goal) => (
            <li key={goal} className="flex gap-2">
              <span aria-hidden="true" className="text-primary">
                ·
              </span>
              {goal}
            </li>
          ))}
        </ul>
      </section>

      <p className="rounded-lg border border-border/70 bg-muted/25 p-3 text-[11px] leading-relaxed text-muted-foreground">
        Hints unlock after a failed run. You can run the design as many times as you like before
        spending one.
      </p>
    </>
  );
}
