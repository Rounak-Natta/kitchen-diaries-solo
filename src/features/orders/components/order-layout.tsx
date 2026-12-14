"use client";

import type {
  MenuCategoryDto,
  MenuItemDto,
} from "../types";

import { CartSheet } from "./cart-sheet";
import {
  MenuGrid,
} from "./menu-grid";

interface OrderLayoutProps {
  menuItems: MenuItemDto[];
  categories: MenuCategoryDto[];
}

export function OrderLayout({menuItems, categories}: OrderLayoutProps) {
  return (
    <main className="grid kd-pos min-h-0 gap-4 xl:h-[calc(100dvh-124px)] xl:min-h-[500px] xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="min-h-[32rem] overflow-hidden rounded-xl border bg-card xl:min-h-0">
        <MenuGrid
          menuItems={menuItems}
          categories={categories}
        />
      </section>

      <aside className="min-h-[32rem] overflow-hidden rounded-xl border bg-card xl:min-h-0">
        <CartSheet />
      </aside>
    </main>
  );
}
