import {
  describe,
  expect,
  it,
} from "vitest";

import {
  DeviceStatus,
  Role,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import {
  createActivationCode,
} from "@/lib/subscription/activation-code-service";

import {
  activateRestaurant,
} from "@/lib/subscription/restaurant-activation";

async function createTestRestaurant(
  suffix: string,
) {
  return prisma.restaurant.create({
    data: {
      name:
        `Restaurant Activation Test ${suffix}`,
    },
  });
}

async function createTestOwner(
  restaurantId: string,
  suffix: string,
) {
  return prisma.user.create({
    data: {
      name:
        `Restaurant Activation Owner ${suffix}`,

      email:
        `restaurant-activation-${suffix}@example.com`,

      password:
        "test-password",

      role:
        Role.OWNER,

      restaurantId,
    },
  });
}

describe(
  "restaurant activation service",
  () => {
    it(
      "creates a subscription and device and consumes the activation code",
      async () => {
        const suffix =
          `${Date.now()}-success`;

        const restaurant =
          await createTestRestaurant(
            suffix,
          );

        const user =
          await createTestOwner(
            restaurant.id,
            suffix,
          );

        const activationCode =
          await createActivationCode({
            plan:
              SubscriptionPlan.PRO,

            durationMonths:
              12,
          });

        const result =
          await activateRestaurant({
            code:
              activationCode.code,

            restaurantId:
              restaurant.id,

            userId:
              user.id,

            deviceKey:
              `restaurant-device-${suffix}`,

            deviceName:
              "Main POS",
          });

        expect(
          result.subscription.id,
        ).toBeTruthy();

      

        expect(
          result.subscription.plan,
        ).toBe(
          SubscriptionPlan.PRO,
        );

        expect(
          result.subscription.status,
        ).toBe(
          SubscriptionStatus.ACTIVE,
        );

        expect(
          result.subscription.maxDevices,
        ).toBe(1);

        expect(
          result.device.id,
        ).toBeTruthy();

        expect(
          result.device.restaurantId,
        ).toBe(
          restaurant.id,
        );

        expect(
          result.device.status,
        ).toBe(
          DeviceStatus.ACTIVE,
        );

        expect(
          result.device.name,
        ).toBe("Main POS");

        const databaseCode =
          await prisma.activationCode.findUnique({
            where: {
              id:
                activationCode.id,
            },
          });

        expect(
          databaseCode?.status,
        ).toBe(
          "USED",
        );

        const subscriptions =
          await prisma.subscription.findMany({
            where: {
              restaurantId:
                restaurant.id,
            },
          });

        expect(
          subscriptions,
        ).toHaveLength(1);

        const devices =
          await prisma.device.findMany({
            where: {
              restaurantId:
                restaurant.id,
            },
          });

        expect(
          devices,
        ).toHaveLength(1);
      },
    );

    it(
  "rolls back the entire activation when device creation fails",
  async () => {
    const suffix =
      `${Date.now()}-rollback`;

    const restaurant =
      await createTestRestaurant(
        suffix,
      );

    const user =
      await createTestOwner(
        restaurant.id,
        suffix,
      );

    const existingDeviceKey =
      `existing-device-${suffix}`;

    // Create a device with the same key first.
    // This gives us a guaranteed unique-constraint
    // failure when the activation transaction tries
    // to create another device with the same key.
    await prisma.device.create({
      data: {
        deviceKeyHash:
          existingDeviceKey,

        name:
          "Existing Device",

        status:
          DeviceStatus.ACTIVE,

        activatedAt:
          new Date(),

        lastSeenAt:
          new Date(),

        restaurantId:
          restaurant.id,

        activatedById:
          user.id,
      },
    });

    const activationCode =
      await createActivationCode({
        plan:
          SubscriptionPlan.BASIC,

        durationMonths:
          6,
      });

    await expect(
      activateRestaurant({
        code:
          activationCode.code,

        restaurantId:
          restaurant.id,

        userId:
          user.id,

        deviceKey:
          existingDeviceKey,
      }),
    ).rejects.toThrow();

    // Activation code must remain AVAILABLE.
    const databaseCode =
      await prisma.activationCode.findUnique({
        where: {
          id:
            activationCode.id,
        },
      });

    expect(
      databaseCode?.status,
    ).toBe("AVAILABLE");

    expect(
      databaseCode?.usedAt,
    ).toBeNull();

    // No subscription should have been created.
    const subscriptions =
      await prisma.subscription.findMany({
        where: {
          restaurantId:
            restaurant.id,
        },
      });

    expect(
      subscriptions,
    ).toHaveLength(0);

    // Only the pre-existing device should remain.
    const devices =
      await prisma.device.findMany({
        where: {
          restaurantId:
            restaurant.id,
        },
      });

    expect(
      devices,
    ).toHaveLength(1);

    expect(
      devices[0]?.name,
    ).toBe("Existing Device");
  },
);

    it(
      "rejects a second activation for the same restaurant",
      async () => {
        const suffix =
          `${Date.now()}-second`;

        const restaurant =
          await createTestRestaurant(
            suffix,
          );

        const user =
          await createTestOwner(
            restaurant.id,
            suffix,
          );

        const firstCode =
          await createActivationCode({
            plan:
              SubscriptionPlan.BASIC,

            durationMonths:
              6,
          });

        await activateRestaurant({
          code:
            firstCode.code,

          restaurantId:
            restaurant.id,

          userId:
            user.id,

          deviceKey:
            `first-device-${suffix}`,
        });

        const secondCode =
          await createActivationCode({
            plan:
              SubscriptionPlan.PRO,

            durationMonths:
              12,
          });

        await expect(
          activateRestaurant({
            code:
              secondCode.code,

            restaurantId:
              restaurant.id,

            userId:
              user.id,

            deviceKey:
              `second-device-${suffix}`,
          }),
        ).rejects.toThrow(
          "Restaurant already has an active subscription.",
        );

        const secondCodeRecord =
          await prisma.activationCode.findUnique({
            where: {
              id:
                secondCode.id,
            },
          });

        expect(
          secondCodeRecord?.status,
        ).toBe(
          "AVAILABLE",
        );
      },
    );
  },
);