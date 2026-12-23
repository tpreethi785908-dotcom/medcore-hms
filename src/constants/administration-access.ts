import type { UserRole } from "@/types/roles";

export type AdministrationAccess = "manage" | "read" | "none";

export const administrationRoutes = [
  "/hospitals",
  "/departments",
  "/staff",
  "/wards",
] as const;

export function isAdministrationRoute(pathname: string): boolean {
  return administrationRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
}

export function getAdministrationAccess(
  role: UserRole,
  pathname: string
): AdministrationAccess {
  if (!isAdministrationRoute(pathname)) {
    return "none";
  }

  if (role === "HOSPITAL_ADMIN") {
    return "manage";
  }

  if (
    role === "SUPER_ADMIN" &&
    pathname === "/hospitals"
  ) {
    return "manage";
  }

  if (
    pathname === "/departments" &&
    (
      role === "DOCTOR" ||
      role === "NURSE" ||
      role === "RECEPTIONIST"
    )
  ) {
    return "read";
  }

  return "none";
}
