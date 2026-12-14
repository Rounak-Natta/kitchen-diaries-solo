import { z } from "zod";

const optionalText = (
  maximumLength: number,
) =>
  z
    .string()
    .trim()
    .max(maximumLength)
    .optional();

export const paymentMethodSchema =
  z.enum([
    "CASH",
    "CARD",
    "UPI",
    "WALLET",
    "BANK_TRANSFER",
  ]);

export const paymentInputSchema =
  z
    .object({
      idempotencyKey:
        z.string().uuid(),

      method:
        paymentMethodSchema,

      tenderedAmount: z
        .number()
        .finite()
        .positive()
        .max(99_999_999.99),

      referenceNo:
        optionalText(150),

      notes:
        optionalText(500),
    })
    .strict();

export const createBillSchema =
  z
    .object({
      idempotencyKey:
        z.string().uuid(),

      orderId: z
        .string()
        .trim()
        .min(1)
        .max(100),

      customerName:
        optionalText(150),

      customerPhone:
        optionalText(30),

      customerAddress:
        optionalText(500),

      notes:
        optionalText(500),

      payment:
        paymentInputSchema.optional(),
    })
    .strict();

export const addPaymentSchema =
  paymentInputSchema;

export type CreateBillInput =
  z.infer<
    typeof createBillSchema
  >;

export type AddPaymentInput =
  z.infer<
    typeof addPaymentSchema
  >;