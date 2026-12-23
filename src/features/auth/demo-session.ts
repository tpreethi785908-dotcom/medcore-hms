import type { UserRole } from "@/types/roles";
import { ROLE_DEFINITIONS } from "@/constants/roles";

const SESSION_KEY = "medcore.demo.session.v1";

export interface DemoSession {
  name: string;
  role: UserRole;
  createdAt: number;
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(ROLE_DEFINITIONS, value)
  );
}

export function createDemoSession(
  name: string,
  role: UserRole
): DemoSession {
  if (!isUserRole(role)) {
    throw new Error("Invalid demonstration role.");
  }

  const session: DemoSession = {
    name: name.trim().slice(0, 80) || "Demo User",
    role,
    createdAt: Date.now(),
  };

  window.sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session)
  );

  window.dispatchEvent(new Event("medcore-session-change"));

  return session;
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);

    if (!raw) {
      return null;
    }

    const session = JSON.parse(raw);

    if (
      !session ||
      typeof session.name !== "string" ||
      !isUserRole(session.role) ||
      typeof session.createdAt !== "number" ||
      !Number.isFinite(session.createdAt)
    ) {
      return null;
    }

    return session as DemoSession;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("medcore-session-change"));
  }
}