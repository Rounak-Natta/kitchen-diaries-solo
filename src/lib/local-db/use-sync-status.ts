"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  syncEngine,
  type SyncEngineState,
} from "./sync-engine";

const initialState: SyncEngineState = {
  status: "IDLE",

  lastSyncAt:
    null,

  lastError:
    null,

  pendingCount: 0,
  failedCount: 0,
  syncingCount: 0,
  isOnline: typeof navigator === "undefined" ? true : navigator.onLine,
};

export function useSyncStatus(): SyncEngineState {
  const [
    state,
    setState,
  ] =
    useState<SyncEngineState>(
      initialState,
    );

  useEffect(() => {
    const unsubscribe = syncEngine.subscribe(setState);
    return () => {
      unsubscribe();
    };
  }, []);

  return state;
}