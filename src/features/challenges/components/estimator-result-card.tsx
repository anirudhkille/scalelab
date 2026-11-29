type EstimatorResultCardProps = {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
};

export function EstimatorResultCard({ label, value, detail }: EstimatorResultCardProps) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
      <p className="text-[10px] tracking-wider text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-mono text-lg">{value}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{detail}</p>
    </div>
  );
}
