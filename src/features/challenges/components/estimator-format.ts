const NUMBER_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const COMPACT_FORMAT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function formatCompact(value: number): string {
  return COMPACT_FORMAT.format(value);
}

export function formatGb(value: number): string {
  if (value >= 1024) {
    return `${formatNumber(value / 1024)} TB`;
  }

  return `${formatNumber(value)} GB`;
}

export function formatBandwidth(mbps: number): string {
  if (mbps >= 1024) {
    return `${formatNumber(mbps / 1024)} Gbps`;
  }

  return `${formatNumber(mbps)} Mbps`;
}

export function ratioCopy(estimate: number, actual: number): string {
  if (actual <= 0 || estimate <= 0) {
    return "Add a target to compare";
  }

  const factor = estimate / actual;
  if (factor >= 0.75 && factor <= 1.5) {
    return `Within ${formatNumber(factor)}× of the challenge target`;
  }

  return `${formatNumber(factor)}× the challenge target`;
}
