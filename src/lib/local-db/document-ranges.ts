import {
  localDb,
  type DocumentNumberRangeRecord,
} from "./db";
import { getLocalSession } from "./session";
import { getBusinessDateKey } from "@/lib/business-date";

export interface SaveDocumentNumberRangeInput {
  id: string;

  deviceId: string;
  restaurantId: string;

  documentType: string;
  businessDate: string;

  startValue: number;
  endValue: number;
  nextValue: number;
}

export async function saveDocumentNumberRange(
  input: SaveDocumentNumberRangeInput,
): Promise<void> {
  const record: DocumentNumberRangeRecord = {
    id: input.id,

    deviceId:
      input.deviceId,

    restaurantId:
      input.restaurantId,

    documentType:
      input.documentType,

    businessDate:
      input.businessDate,

    startValue:
      input.startValue,

    endValue:
      input.endValue,

    nextValue:
      input.nextValue,

    createdAt:
      new Date().toISOString(),
  };

  await localDb.documentNumberRanges.put(
    record,
  );
}

export async function getDocumentNumberRange(
  id: string,
): Promise<DocumentNumberRangeRecord | undefined> {
  return localDb.documentNumberRanges.get(
    id,
  );
}

export async function getAvailableDocumentNumberRange(
  deviceId: string,
  documentType: string,
  businessDate: string,
): Promise<DocumentNumberRangeRecord | undefined> {
  return localDb.documentNumberRanges
    .where(
      "[deviceId+documentType+businessDate]",
    )
    .equals([
      deviceId,
      documentType,
      businessDate,
    ])
    .filter(
      (range) =>
        range.nextValue <=
        range.endValue,
    )
    .first();
}
export async function allocateNextDocumentNumber(
  deviceId: string,
  documentType: string,
  businessDate: string,
): Promise<number | null> {
  return localDb.transaction(
    "rw",
    localDb.documentNumberRanges,
    async () => {
      const range =
        await getAvailableDocumentNumberRange(
          deviceId,
          documentType,
          businessDate,
        );

      if (!range) {
        return null;
      }

      const allocatedNumber =
        range.nextValue;

      range.nextValue += 1;

      await localDb.documentNumberRanges.put(
        range,
      );

      return allocatedNumber;
    },
  );
}



export function buildOfflineDocumentNumber(
  documentType: string,
  businessDate: string,
  sequenceValue: number,
): string {
  const prefixes: Record<string, string> = {
    ORDER: "ORD",
    KOT: "KOT",
    BILL: "BILL",
    RECEIPT: "RCPT",
    INVENTORY_TRANSACTION: "INV",
    WASTAGE: "WST",
    REFUND: "REF",
    EXPORT: "EXP",
  };
  const prefix = prefixes[documentType];
  if (!prefix) throw new Error(`Unsupported document type: ${documentType}.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(businessDate) || !Number.isInteger(sequenceValue) || sequenceValue < 1 || sequenceValue > 9999) {
    throw new Error("Invalid offline document number.");
  }
  return `${prefix}-${businessDate.replaceAll("-", "")}-${String(sequenceValue).padStart(4, "0")}`;
}

const RESERVABLE_DOCUMENT_TYPES = [
  "ORDER",
  "KOT",
  "BILL",
  "RECEIPT",
  "INVENTORY_TRANSACTION",
  "WASTAGE",
  "REFUND",
  "EXPORT",
] as const;

export async function reserveOfflineDocumentNumberRanges(): Promise<number> {
  if (typeof window === "undefined" || !navigator.onLine) return 0;

  const session = await getLocalSession();
  if (!session?.deviceId || !session.restaurantId) return 0;

  const response = await fetch("/api/sync/reserve", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "x-device-id": session.deviceId,
    },
    body: JSON.stringify({
      businessDate: getBusinessDateKey(new Date()),
      documentTypes: RESERVABLE_DOCUMENT_TYPES,
    }),
  });

  if (!response.ok) {
    throw new Error(`Offline document reservation failed with status ${response.status}.`);
  }

  const body = (await response.json()) as {
    success?: boolean;
    data?: {
      ranges?: Array<{
        id: string;
        documentType: string;
        businessDate: string;
        startValue: number;
        endValue: number;
      }>;
    };
  };

  if (!body.success || !Array.isArray(body.data?.ranges)) {
    throw new Error("Invalid offline document reservation response.");
  }

  let saved = 0;
  for (const range of body.data.ranges) {
    if (
      !range.id ||
      !RESERVABLE_DOCUMENT_TYPES.includes(range.documentType as (typeof RESERVABLE_DOCUMENT_TYPES)[number]) ||
      !Number.isInteger(range.startValue) ||
      !Number.isInteger(range.endValue) ||
      range.endValue < range.startValue
    ) {
      continue;
    }

    await saveDocumentNumberRange({
      id: range.id,
      deviceId: session.deviceId,
      restaurantId: session.restaurantId,
      documentType: range.documentType,
      businessDate: range.businessDate,
      startValue: range.startValue,
      endValue: range.endValue,
      nextValue: range.startValue,
    });
    saved++;
  }

  return saved;
}
