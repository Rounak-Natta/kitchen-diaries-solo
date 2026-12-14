"use client";

import {
  useRef,
  useState,
  useTransition,
} from "react";
import {
  useRouter,
} from "next/navigation";
import {
  useQueryClient,
} from "@tanstack/react-query";
import {
  Loader2,
} from "lucide-react";

import {
  createOrder,
} from "../actions/create-order";
import {
  useCartStore,
} from "../store/use-cart";

export function CreateOrderButton() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [
    errorMessage,
    setErrorMessage,
  ] = useState<string | null>(
    null,
  );

  /*
   * The same key is retained while retrying
   * the same submission.
   */
  const idempotencyKeyRef =
    useRef<string | null>(null);

  const items = useCartStore(
    (state) => state.items,
  );

  const orderType =
    useCartStore(
      (state) =>
        state.orderType,
    );

  const tableNumber =
    useCartStore(
      (state) =>
        state.tableNumber,
    );

  const orderNotes =
    useCartStore(
      (state) =>
        state.orderNotes,
    );

  const clearCart =
    useCartStore(
      (state) =>
        state.clearCart,
    );

  const handleCreateOrder = () => {
    if (
      isPending ||
      items.length === 0
    ) {
      return;
    }

    setErrorMessage(null);

    const idempotencyKey =
      idempotencyKeyRef.current ??
      crypto.randomUUID();

    idempotencyKeyRef.current =
      idempotencyKey;

    startTransition(async () => {
      try {
        const orderPayload = {
          idempotencyKey,
          orderType,
          tableNumber: orderType === "DINE_IN" ? tableNumber : undefined,
          notes: orderNotes.trim() || undefined,
          items: items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            variationOptionId: item.variation?.id,
            addonIds: item.addons.map((addon) => addon.id),
            notes: item.notes.trim() || undefined,
          })),
        };

        const result = await createOrder(orderPayload);
        if (!result.success) {
          setErrorMessage(result.error);
          return;
        }

        idempotencyKeyRef.current = null;
        clearCart();

        // Invalidate the cached Orders query so the redirected page never
        // waits for a manual browser refresh to show the new order.
        await queryClient.invalidateQueries({
          queryKey: ["orders"],
          refetchType: "none",
        });

        router.push("/orders");
      } catch (error: unknown) {
        console.error(
          "CREATE_ORDER_CLIENT_ERROR:",
          error,
        );

        setErrorMessage(
          "The order could not be submitted. Please try again.",
        );
      }
    });
  };

  return (
    <div className="space-y-2">
      {errorMessage && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="button"
        onClick={
          handleCreateOrder
        }
        disabled={
          isPending ||
          items.length === 0
        }
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating order...
          </>
        ) : (
          "Create Order"
        )}
      </button>
    </div>
  );
}