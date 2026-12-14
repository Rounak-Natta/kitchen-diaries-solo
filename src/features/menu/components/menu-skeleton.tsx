// features/menu/components/menu-skeleton.tsx
"use client";
import { memo } from "react";

export const MenuSkeleton = memo(() => (
  <div className="grid min-w-[820px] grid-cols-[minmax(180px,2fr)_90px_110px_100px_80px_100px] items-center px-4 py-3">
    <div className="flex items-center gap-3">
      <div className="h-9 w-9 animate-pulse rounded-md bg-muted" />
      <div className="space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
    <div className="h-5 w-16 animate-pulse rounded bg-muted" />
    <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
    <div className="flex items-center gap-1"><div className="h-4 w-4 animate-pulse rounded bg-muted" /><div className="h-4 w-12 animate-pulse rounded bg-muted" /></div>
    <div className="flex items-center gap-1"><div className="h-4 w-4 animate-pulse rounded bg-muted" /><div className="h-4 w-12 animate-pulse rounded bg-muted" /></div>
    <div className="flex gap-2"><div className="h-8 w-8 animate-pulse rounded-md bg-muted" /><div className="h-8 w-8 animate-pulse rounded-md bg-muted" /></div>
  </div>
));