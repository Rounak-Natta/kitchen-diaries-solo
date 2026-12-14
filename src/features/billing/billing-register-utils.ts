import type { BillingHistoryItemDto } from "./types";

export const BILL_FILTERS = ["ALL", "PAID", "PARTIAL", "PENDING", "PARTIALLY_REFUNDED", "REFUNDED", "CANCELLED"] as const;
export type BillFilter = (typeof BILL_FILTERS)[number];

export function summarizeBills(bills: readonly BillingHistoryItemDto[]) {
  return bills.reduce((totals, bill) => {
    if (bill.status === "ACTIVE") {
      totals.active += bill.grandTotal;
      totals.due += bill.dueAmount;
      if (bill.paymentStatus === "PAID") totals.paid += 1;
    }
    return totals;
  }, { active: 0, due: 0, paid: 0 });
}

export function filterBills(bills: readonly BillingHistoryItemDto[], search: string, status: BillFilter) {
  const term = search.trim().toLowerCase();
  return bills.filter(bill => {
    const matchesStatus = status === "ALL" || bill.paymentStatus === status || bill.status === status;
    const matchesSearch = !term || [bill.billNumber, bill.orderNumber, bill.receiptNumber, bill.customerName, bill.createdByName].some(value => value?.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });
}
