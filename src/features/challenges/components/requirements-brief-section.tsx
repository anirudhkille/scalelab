type RequirementsBriefSectionProps = {
  readonly briefMd: string;
};

export function RequirementsBriefSection({ briefMd }: RequirementsBriefSectionProps) {
  return (
    <section>
      <h3 className="text-xs font-semibold tracking-wider uppercase">Brief</h3>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
        {briefMd}
      </p>
    </section>
  );
}
