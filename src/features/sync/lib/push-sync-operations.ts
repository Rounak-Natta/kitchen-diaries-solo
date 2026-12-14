import {
  Prisma,
} from "@prisma/client";

import {
  prisma,
} from "@/lib/prisma";

import {
  authorizeSyncDevice,
} from "./authorize-sync-device";

import {
  processSyncOperation,
} from "./process-sync-operation";

import type {
  SyncPushOperation,
} from "@/features/sync/validations/sync";

// ======================================================
// TYPES
// ======================================================

export interface SyncPushResult {
  operationId: string;

  status:
    | "PENDING"
    | "SYNCING"
    | "PROCESSING"
    | "RETRYING"
    | "COMPLETED"
    | "FAILED"
    | "CONFLICT";

  duplicate: boolean;

  response?: unknown;

  error?: string;
}

interface PushSyncContext {
  userId: string;
  restaurantId: string;
  role?: import("@prisma/client").Role;
  deviceId: string;
}

// ======================================================
// JSON HELPER
// ======================================================

function toInputJson(
  value: unknown,
): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function syncErrorCode(message: string): string {
  if (message === "FORBIDDEN_SYNC_OPERATION") return "FORBIDDEN";
  if (message.startsWith("SYNC_CONFLICT:")) return "VERSION_CONFLICT";
  if (/not found/i.test(message)) return "NOT_FOUND";
  if (/invalid/i.test(message)) return "VALIDATION_ERROR";
  if (/unauthorized|inactive|forbidden/i.test(message)) return "AUTHORIZATION_ERROR";
  if (/insufficient stock/i.test(message)) return "INSUFFICIENT_STOCK";
  return "SYNC_PROCESSING_ERROR";
}

// ======================================================
// MAP EXISTING OPERATION
// ======================================================

function mapExistingOperation(
  operation: {
    operationId: string;

    status:
      | "PENDING"
      | "SYNCING"
      | "PROCESSING"
      | "RETRYING"
      | "COMPLETED"
      | "FAILED"
      | "CONFLICT";

    responsePayload:
      | Prisma.JsonValue
      | null;

    errorMessage:
      | string
      | null;
    conflictCode?: string | null;
  },
): SyncPushResult {
  return {
    operationId:
      operation.operationId,

    status:
      operation.status,

    duplicate:
      true,

    response:
      operation.responsePayload ??
      undefined,

    error:
      operation.errorMessage ??
      undefined,
  };
}

// ======================================================
// PUSH ONE OPERATION
// ======================================================

async function pushOneOperation(
  operation: SyncPushOperation,
  context: PushSyncContext,
): Promise<SyncPushResult> {
  // ----------------------------------------------------
  // RESTAURANT AUTHORIZATION
  // ----------------------------------------------------

  if (
    operation.restaurantId !==
    context.restaurantId
  ) {
    return {
      operationId:
        operation.operationId,

      status:
        "FAILED",

      duplicate:
        false,

      error:
        "Invalid restaurant.",
    };
  }

  // ----------------------------------------------------
  // DEVICE AUTHORIZATION
  // ----------------------------------------------------

  if (operation.deviceId !== context.deviceId) {
    return {
      operationId: operation.operationId,
      status: "FAILED",
      duplicate: false,
      error: "Sync operation is not authorized for this device.",
    };
  }

  const device =
    await authorizeSyncDevice({
      deviceId:
        operation.deviceId,

      restaurantId:
        context.restaurantId,
    });

  if (!device) {
    return {
      operationId:
        operation.operationId,

      status:
        "FAILED",

      duplicate:
        false,

      error:
        "Invalid or inactive device.",
    };
  }

  // ----------------------------------------------------
  // IDEMPOTENCY CHECK
  // ----------------------------------------------------

  const existing =
    await prisma.syncOperation.findUnique({
      where: {
        operationId:
          operation.operationId,
      },

      select: {
        operationId:
          true,

        status:
          true,

        responsePayload:
          true,

        errorMessage:
          true,

        conflictCode:
          true,
      },
    });

  // ----------------------------------------------------
  // IDEMPOTENT RETRY / CONCURRENT REQUEST
  // ----------------------------------------------------

  if (existing) {
    if (
      existing.status === "COMPLETED" ||
      existing.status === "CONFLICT" ||
      existing.status === "SYNCING" ||
      existing.status === "PROCESSING" ||
      existing.status === "RETRYING"
    ) {
      return mapExistingOperation(existing);
    }
  }

  // ----------------------------------------------------
  // CREATE OR CLAIM FOR PROCESSING
  // ----------------------------------------------------

  try {
    return await prisma.$transaction(
      async (tx) => {
        let operationRecord:
          | { operationId: string; status: string }
          | null = null;

        if (existing?.status === "FAILED") {
          const claimed = await tx.syncOperation.updateMany({
            where: {
              operationId: operation.operationId,
              restaurantId: context.restaurantId,
              deviceId: device.id,
              status: "FAILED",
            },
            data: {
              status: "RETRYING",
              retryCount: { increment: 1 },
              lastAttemptAt: new Date(),
            },
          });

          if (claimed.count === 0) {
            const current = await tx.syncOperation.findUnique({
              where: { operationId: operation.operationId },
              select: {
                operationId: true,
                status: true,
                responsePayload: true,
                errorMessage: true,
                conflictCode: true,
              },
            });
            if (current) return mapExistingOperation(current);
            throw new Error("SYNC_OPERATION_NOT_FOUND");
          }

          operationRecord = {
            operationId: operation.operationId,
            status: "RETRYING",
          };
        } else if (!existing) {
          operationRecord = await tx.syncOperation.create({
            data: {
              operationId: operation.operationId,
              deviceId: device.id,
              restaurantId: context.restaurantId,
              operationType: operation.operationType,
              baseVersion: operation.baseVersion,
              entityType: operation.entityType,
              entityId: operation.entityId,
              status: "SYNCING",
              retryCount: 1,
              lastAttemptAt: new Date(),
              requestPayload: toInputJson(operation.payload),
            },
            select: {
              operationId: true,
              status: true,
            },
          });
        } else {
          return mapExistingOperation(existing);
        }

        if (!operationRecord) {
          throw new Error("SYNC_OPERATION_CLAIM_FAILED");
        }

        const processed = await processSyncOperation(
          tx,
          {
            operationId: operationRecord.operationId,
            operationType: operation.operationType,
            baseVersion: operation.baseVersion,
            entityType: operation.entityType,
            entityId: operation.entityId,
            payload: operation.payload,
            restaurantId: context.restaurantId,
            userId: context.userId,
            ...(context.role ? { role: context.role } : {}),
            deviceId: device.id,
          },
        );

        const now = new Date();

        if (processed.status === "COMPLETED") {
          await tx.syncOperation.update({
            where: { operationId: operationRecord.operationId },
            data: {
              status: "COMPLETED",
              responsePayload: processed.response === null
                ? Prisma.JsonNull
                : toInputJson(processed.response),
              resultVersion:
                processed.response &&
                typeof processed.response === "object" &&
                processed.response !== null &&
                typeof (processed.response as { version?: unknown }).version === "number"
                  ? (processed.response as { version: number }).version
                  : null,
              errorMessage: null,
              errorCode: null,
              conflictCode: null,
              conflictPayload: Prisma.JsonNull,
              completedAt: now,
            },
          });

          await tx.device.update({
            where: { id: device.id },
            data: { lastSeenAt: now },
          });

          return {
            operationId: operationRecord.operationId,
            status: "COMPLETED",
            duplicate: false,
            response: processed.response ?? undefined,
          };
        }

        const errorMessage = processed.error ?? "Sync operation failed.";
        const isConflict = errorMessage.startsWith("SYNC_CONFLICT:");
        await tx.syncOperation.update({
          where: { operationId: operationRecord.operationId },
          data: {
            status: isConflict ? "CONFLICT" : "FAILED",
            responsePayload: Prisma.JsonNull,
            errorMessage,
            errorCode: syncErrorCode(errorMessage),
            conflictCode: isConflict ? "VERSION_CONFLICT" : null,
            conflictPayload: isConflict
              ? toInputJson({
                  entityType: operation.entityType,
                  entityId: operation.entityId,
                  baseVersion: operation.baseVersion ?? null,
                })
              : Prisma.JsonNull,
            completedAt: now,
          },
        });

        await tx.device.update({
          where: { id: device.id },
          data: { lastSeenAt: now },
        });

        return {
          operationId: operationRecord.operationId,
          status: isConflict ? "CONFLICT" : "FAILED",
          duplicate: false,
          error: errorMessage,
        };
      },
    );
  } catch (
    error: unknown
  ) {
    // --------------------------------------------------
    // IDEMPOTENCY RACE
    // --------------------------------------------------

    if (
      error instanceof
        Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing =
        await prisma.syncOperation.findUnique({
          where: {
            operationId:
              operation.operationId,
          },

          select: {
            operationId:
              true,

            status:
              true,

            responsePayload:
              true,

            errorMessage:
              true,

            conflictCode:
              true,
          },
        });

      if (existing) {
        return mapExistingOperation(
          existing,
        );
      }
    }

    throw error;
  }
}

// ======================================================
// PUSH MULTIPLE OPERATIONS
// ======================================================

export async function pushSyncOperations(
  operations: SyncPushOperation[],
  context: PushSyncContext,
): Promise<SyncPushResult[]> {
  const results:
    SyncPushResult[] = [];

  for (
    const operation of operations
  ) {
    const result =
      await pushOneOperation(
        operation,
        context,
      );

    results.push(
      result,
    );
  }

  return results;
}