"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ReceiptText, Search, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import PageHeader from "@/components/shared/page-header";
import { formatMoney, formatWorkspaceDate, formatStatus } from "@/components/shared/workspace-format";
import { WorkspaceStatus } from "@/components/shared/workspace-status";
import type { BillingHistoryItemDto } from "../types";

import { BILL_FILTERS as statuses, filterBills, summarizeBills, type BillFilter as Filter } from "../billing-register-utils";

const PAGE_SIZE=12;
function PaymentLabel({bill}: {bill:BillingHistoryItemDto}) {
  return <div className="flex flex-wrap gap-1.5"><WorkspaceStatus value={bill.paymentStatus}/>{bill.status!=="ACTIVE" && bill.status!==bill.paymentStatus && <WorkspaceStatus value={bill.status}/>}</div>;
}
function PaymentMethods({bill}: {bill:BillingHistoryItemDto}) {
  return <span className="text-xs text-muted-foreground">{bill.paymentMethods.length ? [...new Set(bill.paymentMethods)].map(formatStatus).join(", ") : "—"}</span>;
}
export function BillingRegister({bills,canCreateOrder,canReadBill}: {bills:BillingHistoryItemDto[];canCreateOrder:boolean;canReadBill:boolean}) {
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState<Filter>("ALL");
  const [page,setPage]=useState(1);
  const totals=useMemo(()=>summarizeBills(bills),[bills]);
  const filtered=useMemo(()=>filterBills(bills,search,status),[bills,search,status]);
  const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const currentPage=Math.min(page,pageCount);
  const start=(currentPage-1)*PAGE_SIZE;
  const visible=filtered.slice(start,start+PAGE_SIZE);
  return <section className="space-y-5">
    <PageHeader title="Billing" description="Review invoices, outstanding balances and payment activity." action={canCreateOrder?<Link href="/orders/new" prefetch={false} className="kd-primary-button inline-flex"><Plus size={16}/> New order</Link>:undefined}/>
    <section aria-label="Recent billing summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      {title:"Recent bills",value:bills.length,detail:"Latest 100 records maximum"},
      {title:"Active bill value",value:formatMoney(totals.active),detail:"Active bills in this register"},
      {title:"Paid bills",value:totals.paid,detail:"Fully paid active bills"},
      {title:"Outstanding",value:formatMoney(totals.due),detail:"Balance due on active bills"},
    ].map(metric=><div className="kd-panel p-4 sm:p-5" key={metric.title}><p className="text-sm font-medium text-muted-foreground">{metric.title}</p><p className="mt-3 break-words text-[26px] font-semibold tracking-tight tabular-nums">{metric.value}</p><p className="mt-1 text-xs text-muted-foreground">{metric.detail}</p></div>)}</section>
    <section className="kd-panel overflow-hidden" aria-label="Billing register"><div className="flex flex-col justify-between gap-4 border-b px-4 py-4 lg:flex-row lg:items-center sm:px-5"><div><h2 className="text-base font-semibold">Invoice register</h2><p className="mt-0.5 text-xs text-muted-foreground">Most recent bills first · India Standard Time</p></div><div className="flex flex-col gap-2 sm:flex-row"><label className="relative block"><span className="sr-only">Search bills</span><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input type="search" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Bill, order or customer…" className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm sm:w-64"/></label><label><span className="sr-only">Payment or bill status</span><select value={status} onChange={e=>{setStatus(e.target.value as Filter);setPage(1)}} className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm sm:w-44">{statuses.map(value=><option key={value} value={value}>{value==="ALL"?"All statuses":formatStatus(value)}</option>)}</select></label></div></div>
    {visible.length ? <><div className="hidden overflow-x-auto md:block"><table className="kd-table min-w-[790px]"><thead><tr><th scope="col">Bill / order</th><th scope="col">Customer</th><th scope="col">Issued</th><th scope="col">Status</th><th scope="col" className="text-right">Total / due</th><th scope="col"><span className="sr-only">View bill</span></th></tr></thead><tbody>{visible.map(bill=><tr key={bill.id}><td>{canReadBill?<Link href={`/billing/${bill.id}`} prefetch={false} className="font-semibold text-primary hover:underline">{bill.billNumber}</Link>:<span className="font-semibold">{bill.billNumber}</span>}<p className="mt-1 text-xs text-muted-foreground">{bill.orderNumber}</p></td><td><p>{bill.customerName || "Walk-in customer"}</p><p className="mt-1 text-xs text-muted-foreground">By {bill.createdByName}</p></td><td className="whitespace-nowrap text-xs text-muted-foreground">{formatWorkspaceDate(bill.createdAt)}</td><td><PaymentLabel bill={bill}/><div className="mt-1"><PaymentMethods bill={bill}/></div></td><td className="text-right"><p className="kd-amount font-semibold">{formatMoney(bill.grandTotal)}</p>{bill.dueAmount>0 && <p className="kd-amount mt-1 text-xs text-destructive">{formatMoney(bill.dueAmount)} due</p>}</td><td className="text-right">{canReadBill&&<Link href={`/billing/${bill.id}`} prefetch={false} aria-label={`View ${bill.billNumber}`} className="inline-flex items-center justify-center rounded-md p-2 text-primary hover:bg-muted"><ArrowRight size={16}/></Link>}</td></tr>)}</tbody></table></div>
    <div className="divide-y divide-border md:hidden">{visible.map(bill=><article key={bill.id} className="block p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="break-all text-sm font-semibold">{canReadBill?<Link href={`/billing/${bill.id}`} prefetch={false} className="text-primary hover:underline">{bill.billNumber}</Link>:bill.billNumber}</p><p className="mt-1 text-xs text-muted-foreground">{bill.orderNumber} · {bill.customerName || "Walk-in"}</p></div><p className="kd-amount text-sm font-semibold">{formatMoney(bill.grandTotal)}</p></div><div className="mt-3 flex items-center justify-between gap-2"><PaymentLabel bill={bill}/><PaymentMethods bill={bill}/></div><div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground"><span>{formatWorkspaceDate(bill.createdAt)} · {bill.createdByName}</span>{bill.dueAmount>0&&<span className="text-destructive">{formatMoney(bill.dueAmount)} due</span>}</div></article>)}</div></> : <div className="p-12 text-center"><ReceiptText size={28} className="mx-auto mb-3 text-muted-foreground"/><p className="text-sm font-semibold">{bills.length?"No matching bills":"No bills yet"}</p><p className="mt-1 text-sm text-muted-foreground">{bills.length?"Try a different search or status.":"Bills will appear here after you generate them from orders."}</p>{bills.length>0 && <button type="button" className="kd-secondary-button mt-4" onClick={()=>{setSearch("");setStatus("ALL");setPage(1)}}>Clear filters</button>}</div>}
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground sm:px-5"><p>{filtered.length?`${start+1}–${Math.min(start+PAGE_SIZE,filtered.length)} of ${filtered.length} bills`:"0 bills"}</p><div className="flex items-center gap-2"><button type="button" disabled={currentPage<=1} aria-label="Previous page" onClick={()=>setPage(currentPage-1)} className="kd-icon-button inline-flex disabled:opacity-40"><ChevronLeft size={16}/></button><span>Page {currentPage} of {pageCount}</span><button type="button" disabled={currentPage>=pageCount} aria-label="Next page" onClick={()=>setPage(currentPage+1)} className="kd-icon-button inline-flex disabled:opacity-40"><ChevronRight size={16}/></button></div></footer>
    </section>
  </section>;
}
