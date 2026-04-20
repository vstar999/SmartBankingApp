const gbpFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2
});

const gbDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true
});

export function formatGBP(value) {
  const numeric = Number(value || 0);
  return gbpFormatter.format(Number.isFinite(numeric) ? numeric : 0);
}

export function formatDateTimeGB(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return gbDateTimeFormatter.format(parsed);
}
