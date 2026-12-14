const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateTime = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
export const formatMoney = (value: number) => currency.format(value);
export const formatWorkspaceDate = (value: string | Date) => dateTime.format(new Date(value));
export const formatStatus = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, character=>character.toUpperCase());
export function statusTone(value: string): string {
  if (["PAID","COMPLETED","READY"].includes(value)) return "good";
  if (["PENDING","PARTIAL","PREPARING"].includes(value)) return "wait";
  if (["CANCELLED"].includes(value)) return "bad";
  if (["CONFIRMED","BILLED","PARTIALLY_REFUNDED","REFUNDED"].includes(value)) return "info";
  return "neutral";
}
