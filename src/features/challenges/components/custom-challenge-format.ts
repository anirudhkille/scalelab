const NUMBER_FORMAT = new Intl.NumberFormat("en-US");
const MONEY_FORMAT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatCount(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function formatUsd(value: number): string {
  return MONEY_FORMAT.format(value);
}
