"use client";
import { useEffect } from "react";
// Retire old workers without deleting IndexedDB or unsynced records.
export async function warmPwaRoutes(): Promise<void> {}
export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.getRegistrations().then(async registrations => {
      for (const registration of registrations) {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        if (worker && new URL(worker.scriptURL).pathname === "/sw.js") await registration.unregister();
      }
      if ("caches" in window) for (const name of await caches.keys()) if (name.startsWith("kd-app-shell-")) await caches.delete(name);
    }).catch(() => undefined);
  }, []);
  return null;
}
