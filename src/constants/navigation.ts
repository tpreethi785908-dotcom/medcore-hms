import type { UserRole } from "@/types/roles";
import {
  getAdministrationAccess,
  isAdministrationRoute,
} from "@/constants/administration-access";

export const navigationGroups = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "dashboard", ready: true },
      { label: "Analytics", href: "/analytics", icon: "analytics", ready: true },
    ],
  },
  {
    title: "Hospital management",
    items: [
      { label: "Hospitals", href: "/hospitals", icon: "hospital", ready: true },
      { label: "Departments", href: "/departments", icon: "departments", ready: true },
      { label: "Staff", href: "/staff", icon: "patients", ready: true },
      { label: "Wards and beds", href: "/wards", icon: "hospital", ready: true },
      { label: "Doctors", href: "/doctors", icon: "doctors", ready: true },
      { label: "Patients", href: "/patients", icon: "patients", ready: true },
      { label: "Appointments", href: "/appointments", icon: "appointments", ready: true },
    ],
  },
  {
    title: "Clinical services",
    items: [
      { label: "Medical records", href: "/medical-records", icon: "records", ready: true },
      { label: "Prescriptions", href: "/prescriptions", icon: "prescriptions", ready: true },
      { label: "Laboratory", href: "/laboratory", icon: "laboratory", ready: true },
      { label: "Pharmacy", href: "/pharmacy", icon: "pharmacy", ready: true },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Billing", href: "/billing", icon: "billing", ready: true },
      { label: "Notifications", href: "/notifications", icon: "notifications", ready: true },
      { label: "Patient portal", href: "/portal", icon: "portal", ready: true },
      { label: "Settings", href: "/settings", icon: "settings", ready: true },
    ],
  },
] as const;

const ROLE_NAVIGATION: Record<UserRole, readonly string[]> = {
  SUPER_ADMIN: [
    "/dashboard", "/hospitals", "/analytics",
    "/notifications", "/settings",
  ],
  HOSPITAL_ADMIN: [
    "/dashboard", "/analytics", "/hospitals",
    "/departments", "/staff", "/wards",
    "/doctors", "/patients", "/appointments",
    "/medical-records", "/prescriptions",
    "/laboratory", "/pharmacy", "/billing",
    "/notifications", "/portal", "/settings",
  ],
  DOCTOR: [
    "/dashboard", "/departments", "/patients",
    "/appointments", "/medical-records",
    "/prescriptions", "/laboratory",
    "/notifications", "/settings",
  ],
  NURSE: [
    "/dashboard", "/departments", "/patients",
    "/appointments", "/medical-records",
    "/notifications", "/settings",
  ],
  RECEPTIONIST: [
    "/dashboard", "/departments", "/patients",
    "/doctors", "/appointments",
    "/notifications", "/settings",
  ],
  LAB_TECHNICIAN: [
    "/dashboard", "/laboratory",
    "/notifications", "/settings",
  ],
  PHARMACIST: [
    "/dashboard", "/prescriptions", "/pharmacy",
    "/notifications", "/settings",
  ],
  ACCOUNTANT: [
    "/dashboard", "/billing", "/analytics",
    "/notifications", "/settings",
  ],
  PATIENT: [
    "/dashboard", "/portal",
    "/notifications", "/settings",
  ],
};

export function getRoleNavigation(role: UserRole) {
  const allowed = ROLE_NAVIGATION[role];

  return navigationGroups
    .map((group) => ({
      title: group.title,
      items: group.items.filter((item) =>
        allowed.includes(item.href) &&
        (
          !isAdministrationRoute(item.href) ||
          getAdministrationAccess(role, item.href) !== "none"
        )
      ),
    }))
    .filter((group) => group.items.length > 0);
}
