"use client";

import {
  LogOut,
  Loader2,
} from "lucide-react";
import {
  useTransition,
} from "react";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({
  className,
}: LogoutButtonProps) {

  const [
    pending,
    startTransition,
  ] = useTransition();

  function handleLogout(): void {
    if (pending) {
      return;
    }

    startTransition(
      async () => {
        try {
          const response = await fetch(
            "/api/auth/logout",
            {
              method:
                "POST",

              credentials:
                "same-origin",

              cache:
                "no-store",
            },
          );
          if (!response.ok) throw new Error("Logout failed");
          window.location.replace("/login");
        } catch (error) { console.error(error); }
      },
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={
        handleLogout
      }
      className={
        className ??
        "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
      }
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}

      Logout
    </button>
  );
}