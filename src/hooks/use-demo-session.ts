"use client";

import { useSyncExternalStore } from "react";
import {
  getDemoSession,
  type DemoSession,
} from "@/features/auth/demo-session";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("medcore-session-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("medcore-session-change", callback);
  };
}

function getSnapshot(): string {
  const session = getDemoSession();
  return session ? JSON.stringify(session) : "";
}

function getServerSnapshot(): string {
  return "";
}

export function useDemoSession(): DemoSession | null {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return snapshot ? JSON.parse(snapshot) : null;
}