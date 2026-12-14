import { prisma } from "@/lib/prisma";

import type {
  OrderItemDetailsDto,
  OrderListItemDto,
} from "../types";

export async function getOrdersForList(
  restaurantId: string,
): Promise<OrderListItemDto[]> {
  const orders = await prisma.$queryRaw<Array<{
    id: string; orderNumber: string; orderType: OrderListItemDto["orderType"];
    status: OrderListItemDto["status"]; total: {toString():string}; createdAt: Date;
    createdByName: string; totalItems: number; billId: string | null;
  }>>`
    SELECT o.id, o."orderNumber", o."orderType", o.status, o.total, o."createdAt",
      u.name AS "createdByName", b.id AS "billId",
      COALESCE((SELECT SUM(i.quantity)::int FROM "OrderItem" i WHERE i."orderId" = o.id), 0) AS "totalItems"
    FROM (SELECT id, "orderNumber", "orderType", status, total, "createdAt", "createdById"
      FROM "Order" WHERE "restaurantId" = ${restaurantId} ORDER BY "createdAt" DESC LIMIT 100) o
    JOIN "User" u ON u.id = o."createdById"
    LEFT JOIN "Bill" b ON b."orderId" = o.id
    ORDER BY o."createdAt" DESC
  `;
  return orders.map(order => ({...order, total: Number(order.total), createdAt: order.createdAt.toISOString()}));
}

export async function getOrderItemsForDisplay(
  restaurantId: string,
  orderId: string,
): Promise<OrderItemDetailsDto[] | null> {
  const order =
    await prisma.order.findFirst({
      where: {
        id: orderId,
        restaurantId,
      },

      select: {
        id: true,
      },
    });

  if (!order) {
    return null;
  }

  const items =
    await prisma.orderItem.findMany({
      where: {
        orderId,
      },

      select: {
        id: true,
        itemName: true,
        quantity: true,
        totalPrice: true,
        notes: true,

        variationOption: {
          select: {
            name: true,
          },
        },

        addons: {
          select: {
            id: true,

            addon: {
              select: {
                name: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: "asc",
      },
    });

  return items.map((item) => ({
    id: item.id,
    itemName: item.itemName,
    quantity: item.quantity,
    totalPrice: Number(
      item.totalPrice,
    ),
    notes: item.notes,

    variationName:
      item.variationOption?.name ??
      null,

    addons: item.addons.map(
      (addon) => ({
        id: addon.id,
        name: addon.addon.name,
      }),
    ),
  }));
}