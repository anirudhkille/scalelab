import { BookOpen } from "lucide-react";

export function FailureWhyItMatters({ whyItMatters }: { readonly whyItMatters: string }) {
  return (
    <section className="rounded-lg border bg-muted/25 p-4">
      <div className="flex items-center gap-2">
        <BookOpen className="size-4 text-muted-foreground" />
        <h3 className="text-xs font-semibold tracking-wider uppercase">Why this matters</h3>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{whyItMatters}</p>
    </section>
  );
}
