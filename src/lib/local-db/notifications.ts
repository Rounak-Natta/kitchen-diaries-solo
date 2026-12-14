import { localDb, type LocalNotification } from "./db";

export interface LocalNotificationInput {
  restaurantId: string;
  title: string;
  message: string;
  type: string;
  dedupeKey: string;
  entityType?: string | null;
  entityId?: string | null;
  orderId?: string | null;
  orderNumber?: string | null;
  status?: string | null;
}

export async function createLocalNotification(input: LocalNotificationInput): Promise<void> {
  const existing = await localDb.notifications
    .where("dedupeKey")
    .equals(input.dedupeKey)
    .first();

  if (existing) return;

  const now = new Date().toISOString();
  const notification: LocalNotification = {
    id: crypto.randomUUID(),
    restaurantId: input.restaurantId,
    title: input.title,
    message: input.message,
    type: input.type,
    dedupeKey: input.dedupeKey,
    entityType: input.entityType ?? null,
    entityId: input.entityId ?? null,
    orderId: input.orderId ?? null,
    orderNumber: input.orderNumber ?? null,
    status: input.status ?? null,
    readAt: null,
    createdAt: now,
    updatedAt: now,
    version: 1,
  };

  await localDb.notifications.put(notification);
}

export async function markLocalNotificationRead(id: string): Promise<void> {
  await localDb.notifications.update(id, {
    readAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

export async function markAllLocalNotificationsRead(restaurantId: string): Promise<void> {
  const unread = await localDb.notifications
    .where("restaurantId")
    .equals(restaurantId)
    .filter((item) => !item.readAt)
    .toArray();

  const now = new Date().toISOString();
  await localDb.transaction("rw", localDb.notifications, async () => {
    for (const item of unread) {
      await localDb.notifications.update(item.id, {
        readAt: now,
        updatedAt: now,
      });
    }
  });
}
