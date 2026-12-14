"use client";

import Link from "next/link";
import { Ban, Loader2, ReceiptText } from "lucide-react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { cancelOrder, updateOrderLifecycle } from "../actions/order-lifecycle-actions";
import { canCancelOrderStatus, formatOrderStatus, getAllowedManualOrderTransitions } from "../lib/order-state-machine";
import type { OrderLifecycleDto, OrderLifecycleStatus } from "../types";

interface OrderLifecyclePanelProps {
  order: OrderLifecycleDto;
  canUpdateStatus: boolean;
  canCancel: boolean;
}

export function OrderLifecyclePanel({
  order,
  canUpdateStatus,
  canCancel,
}: OrderLifecyclePanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const allowedTransitions = getAllowedManualOrderTransitions(order.status);

  async function applyOnlineStatus(targetStatus: "CONFIRMED" | "PREPARING" | "READY") {
    const serverOrderId = order.serverOrderId ?? order.id;

    const result = await updateOrderLifecycle(serverOrderId, {
      expectedVersion: order.version,
      targetStatus,
    });

    if (!result.success) {
      setErrorMessage(result.error);
      return;
    }

    setSuccessMessage(result.message);
    router.refresh();
  }

  function handleStatusChange(targetStatus: OrderLifecycleStatus) {
    if (pending) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    startTransition(async () => {
      try {
        if (!navigator.onLine) throw new Error("Reconnect to update this order.");

        await applyOnlineStatus(
          targetStatus as "CONFIRMED" | "PREPARING" | "READY",
        );
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Order update failed.");
      }
    });
  }

  function handleCancel() {
    if (pending || !canCancel) return;

    const reason = window.prompt(`Enter the reason for cancelling ${order.orderNumber}:`);
    if (reason === null) return;

    const normalizedReason = reason.trim();
    if (normalizedReason.length < 3) {
      window.alert("Cancellation reason must contain at least 3 characters.");
      return;
    }

    if (!window.confirm("Cancel this order? This action cannot be reversed from the order screen.")) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    startTransition(async () => {
      try {
        if (!navigator.onLine) throw new Error("Reconnect to update this order.");

        const serverOrderId = order.serverOrderId ?? order.id;
        const result = await cancelOrder(serverOrderId, {
          expectedVersion: order.version,
          reason: normalizedReason,
        });

        if (!result.success) {
          setErrorMessage(result.error);
          return;
        }

        setSuccessMessage(result.message);
        router.refresh();
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Cancellation failed.");
      }
    });
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Next action</p>
          <h2 className="mt-1 text-lg font-semibold">Advance this order</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Move the order one step at a time. Billing controls Billed and Completed.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {canUpdateStatus && allowedTransitions.map((status) => (
          <button
            key={status}
            type="button"
            disabled={pending}
            onClick={() => handleStatusChange(status)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Move to {formatOrderStatus(status)}
          </button>
        ))}

        {order.bill && (
          <Link prefetch={false}
            href={`/billing/${order.bill.id}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium transition hover:bg-muted"
          >
            <ReceiptText className="h-4 w-4" /> Open Bill
          </Link>
        )}

        {canCancel && !order.bill && canCancelOrderStatus(order.status) && (
          <button
            type="button"
            disabled={pending}
            onClick={handleCancel}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-destructive/30 px-5 text-sm font-semibold text-destructive transition hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Ban className="h-4 w-4" /> Cancel Order
          </button>
        )}
      </div>
    </section>
  );
}
