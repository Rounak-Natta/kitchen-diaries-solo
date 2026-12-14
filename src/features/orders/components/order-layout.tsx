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
    <main className="grid min-h-[calc(100dvh-4rem)] gap-3 bg-muted/20 p-3 xl:h-[calc(100dvh-4rem)] xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="min-h-[32rem] overflow-hidden rounded-xl border bg-card shadow-sm xl:min-h-0">
        <MenuGrid
          menuItems={menuItems}
          categories={categories}
        />
      </section>

      <aside className="min-h-[32rem] overflow-hidden rounded-xl border bg-card shadow-sm xl:min-h-0">
        <CartSheet />
      </aside>
    </main>
  );
}