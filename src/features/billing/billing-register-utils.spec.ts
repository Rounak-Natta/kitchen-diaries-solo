import { describe, expect, it } from "vitest";
import { filterBills, summarizeBills } from "./billing-register-utils";
import type { BillingHistoryItemDto } from "./types";

const sample: BillingHistoryItemDto = {
  id: "one", billNumber: "BILL-001", orderNumber: "ORD-001", receiptNumber: null,
  customerName: "Walk-in", createdByName: "Demo Owner", grandTotal: 300,
  amountPaid: 300, dueAmount: 0, status: "ACTIVE", paymentStatus: "PAID",
  createdAt: "2026-12-14T10:00:00.000Z", paymentMethods: ["CASH"],
};
const bills: BillingHistoryItemDto[] = [sample,
  {...sample, id: "two", billNumber: "BILL-002", orderNumber: "ORD-002", customerName: "Priya", grandTotal: 500, amountPaid: 200, dueAmount: 300, paymentStatus: "PARTIAL"},
  {...sample, id: "three", status: "CANCELLED"},
];

describe("billing register", () => {
  it("summarizes active bills only", () => expect(summarizeBills(bills)).toEqual({active:800,due:300,paid:1}));
  it("matches customer search and status together", () => expect(filterBills(bills," PRIYA ","PARTIAL").map(b=>b.id)).toEqual(["two"]));
  it("filters cancelled records by bill status", () => expect(filterBills(bills,"","CANCELLED").map(b=>b.id)).toEqual(["three"]));
  it("handles no matches and empty data", () => { expect(filterBills(bills,"not-found","ALL")).toEqual([]); expect(summarizeBills([])).toEqual({active:0,due:0,paid:0}); });
});
