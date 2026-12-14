"use client";

import { useState } from "react";


export default function LogoutButton() {

  const [loading, setLoading] =
    useState(false);

  async function handleLogout() {
    try {
      setLoading(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) throw new Error("Logout failed");
      window.location.replace("/login");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="btn-primary min-w-[140px] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading
        ? "Logging out..."
        : "Logout"}
    </button>
  );
}