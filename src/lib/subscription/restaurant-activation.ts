import crypto from "node:crypto";

import {
  ActivationCodeStatus,
  DeviceStatus,
  SubscriptionStatus,
  SubscriptionPlan,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import {
  findUsableActivationCode,
} from "@/lib/subscription/activation-code";

interface ActivateRestaurantInput {
  code: string;
  restaurantId: string;
  userId: string;
  deviceKey: string;
  deviceName?: string;
}

interface ActivatedRestaurant {
  subscription: {
    id: string;
    restaurantId: string;
    plan: SubscriptionPlan;
    status: SubscriptionStatus;
    startsAt: Date;
    expiresAt: Date;
    maxDevices: number;
  };

  device: {
    id: string;
    restaurantId: string;
    status: DeviceStatus;
    name: string | null;
    activatedAt: Date | null;
  };
}

function hashDeviceKey(
  deviceKey: string,
): string {
  return crypto
    .createHash("sha256")
    .update(
      deviceKey.trim(),
      "utf8",
    )
    .digest("hex");
}

export async function activateRestaurant(
  input: ActivateRestaurantInput,
): Promise<ActivatedRestaurant> {
  /*
   * --------------------------------------------------
   * 1. Validate required input
   * --------------------------------------------------
   */

  const code =
    input.code.trim();

  const deviceKey =
    input.deviceKey.trim();

  if (!code) {
    throw new Error(
      "Activation code is required.",
    );
  }

  if (!deviceKey) {
    throw new Error(
      "Device key is required.",
    );
  }

  if (!input.restaurantId) {
    throw new Error(
      "Restaurant ID is required.",
    );
  }

  if (!input.userId) {
    throw new Error(
      "User ID is required.",
    );
  }

  /*
   * --------------------------------------------------
   * 2. Validate activation code
   * --------------------------------------------------
   */

  const activationCode =
    await findUsableActivationCode(code);

  if (!activationCode) {
    throw new Error(
      "Invalid, expired, revoked, or already used activation code.",
    );
  }

  /*
   * --------------------------------------------------
   * 3. Make sure the activation code is either:
   *
   * - unassigned, or
   * - already assigned to this restaurant
   * --------------------------------------------------
   */

  if (
    activationCode.restaurantId &&
    activationCode.restaurantId !==
      input.restaurantId
  ) {
    throw new Error(
      "Activation code does not belong to this restaurant.",
    );
  }

  /*
   * --------------------------------------------------
   * 4. Calculate subscription dates
   * --------------------------------------------------
   */

  const startsAt =
    new Date();

  const expiresAt =
    new Date(startsAt);

  expiresAt.setMonth(
    expiresAt.getMonth() +
      activationCode.durationMonths,
  );

  /*
   * --------------------------------------------------
   * 5. Hash the device key
   *
   * Never store the plaintext device key.
   * --------------------------------------------------
   */

  const deviceKeyHash =
    hashDeviceKey(deviceKey);

  /*
   * --------------------------------------------------
   * 6. Everything below must happen atomically.
   *
   * If subscription/device creation fails,
   * activation code consumption is rolled back.
   * --------------------------------------------------
   */

  return prisma.$transaction(
    async (transaction) => {
      /*
       * ------------------------------------------------
       * 6a. Verify restaurant exists and is active
       * ------------------------------------------------
       */

      const restaurant =
        await transaction.restaurant.findUnique({
          where: {
            id:
              input.restaurantId,
          },

          select: {
            id: true,
            isActive: true,
          },
        });

      if (!restaurant) {
        throw new Error(
          "Restaurant not found.",
        );
      }

      if (!restaurant.isActive) {
        throw new Error(
          "Restaurant is inactive.",
        );
      }

      /*
       * ------------------------------------------------
       * 6b. Verify activating user belongs to restaurant
       * ------------------------------------------------
       */

      const user =
        await transaction.user.findUnique({
          where: {
            id:
              input.userId,
          },

          select: {
            id: true,
            restaurantId: true,
            isActive: true,
          },
        });

      if (!user) {
        throw new Error(
          "User not found.",
        );
      }

      if (!user.isActive) {
        throw new Error(
          "User is inactive.",
        );
      }

      if (
        user.restaurantId !==
        input.restaurantId
      ) {
        throw new Error(
          "User is not authorized for this restaurant.",
        );
      }

      /*
       * ------------------------------------------------
       * 6c. Restaurant can have only one active
       *     subscription.
       * ------------------------------------------------
       */

      const existingSubscription =
        await transaction.subscription.findFirst({
          where: {
            restaurantId:
              input.restaurantId,

            status:
              SubscriptionStatus.ACTIVE,

            expiresAt: {
              gt: startsAt,
            },
          },

          select: {
            id: true,
          },
        });

      if (existingSubscription) {
        throw new Error(
          "Restaurant already has an active subscription.",
        );
      }

      /*
       * ------------------------------------------------
       * 6d. Restaurant can have only one active device.
       * ------------------------------------------------
       */

      /*
       * A restaurant can have one active device, but the
       * same physical device is allowed to renew an expired
       * subscription with a new activation code. This is
       * important for normal subscription renewal.
       */
      const existingDevice =
        await transaction.device.findUnique({
          where: {
            deviceKeyHash,
          },

          select: {
            id: true,
            restaurantId: true,
            status: true,
          },
        });

      if (
        existingDevice &&
        existingDevice.restaurantId !==
          input.restaurantId
      ) {
        throw new Error(
          "Device is already bound to another restaurant.",
        );
      }

      const existingActiveDevice =
        await transaction.device.findFirst({
          where: {
            restaurantId:
              input.restaurantId,
            status:
              DeviceStatus.ACTIVE,
          },

          select: {
            id: true,
            deviceKeyHash: true,
          },
        });

      if (
        existingActiveDevice &&
        existingActiveDevice.deviceKeyHash !==
          deviceKeyHash
      ) {
        throw new Error(
          "This restaurant already has an active device.",
        );
      }

      /*
       * ------------------------------------------------
       * 6f. Atomically consume activation code.
       *
       * updateMany + AVAILABLE condition protects
       * against the same code being consumed twice.
       * ------------------------------------------------
       */

      const updatedCode =
        await transaction.activationCode.updateMany({
          where: {
            id:
              activationCode.id,

            status:
              ActivationCodeStatus.AVAILABLE,
          },

          data: {
            status:
              ActivationCodeStatus.USED,

            usedAt:
              startsAt,

            restaurantId:
              input.restaurantId,
          },
        });

      if (
        updatedCode.count !== 1
      ) {
        throw new Error(
          "Activation code is no longer available.",
        );
      }

      /*
       * ------------------------------------------------
       * 6g. Create subscription.
       * ------------------------------------------------
       */

      const subscription =
        await transaction.subscription.create({
          data: {
            plan:
              activationCode.plan,

            status:
              SubscriptionStatus.ACTIVE,

            startsAt,

            expiresAt,

            maxDevices: 1,

            restaurantId:
              input.restaurantId,
          },

          select: {
            id: true,

            restaurantId: true,

            plan: true,

            status: true,

            startsAt: true,

            expiresAt: true,

            maxDevices: true,
          },
        });

      /*
       * ------------------------------------------------
       * 6h. Create device.
       * ------------------------------------------------
       */

      const device =
        existingDevice
          ? await transaction.device.update({
              where: {
                id: existingDevice.id,
              },

              data: {
                name:
                  input.deviceName?.trim() ||
                  null,

                status:
                  DeviceStatus.ACTIVE,

                activatedAt:
                  startsAt,

                lastSeenAt:
                  startsAt,

                revokedAt:
                  null,

                activatedById:
                  input.userId,
              },

              select: {
                id: true,
                restaurantId: true,
                status: true,
                name: true,
                activatedAt: true,
              },
            })
          : await transaction.device.create({
              data: {
                deviceKeyHash,

                name:
                  input.deviceName?.trim() ||
                  null,

                status:
                  DeviceStatus.ACTIVE,

                activatedAt:
                  startsAt,

                lastSeenAt:
                  startsAt,

                restaurantId:
                  input.restaurantId,

                activatedById:
                  input.userId,
              },

              select: {
                id: true,
                restaurantId: true,
                status: true,
                name: true,
                activatedAt: true,
              },
            });

      /*
       * ------------------------------------------------
       * 6i. Return the complete activation result.
       * ------------------------------------------------
       */

      return {
        subscription,
        device,
      };
    },
  );
}