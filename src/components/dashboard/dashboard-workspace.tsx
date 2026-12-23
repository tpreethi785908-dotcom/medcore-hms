"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { RoleWorkspace } from "./role-workspace";
import { DoctorWorkspace } from "./doctor-workspace";
import { useDemoSession } from "@/hooks/use-demo-session";
import {
  getAdministrationAccess,
  isAdministrationRoute,
} from "@/constants/administration-access";

export function DashboardWorkspace({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const session = useDemoSession();

  if (isAdministrationRoute(pathname)) {
    if (!session) {
      return (
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto size-12 text-teal-700" />

          <h1 className="mt-5 text-2xl font-bold">
            Demo sign-in required
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Select a demonstration role before accessing
            hospital administration.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Sign in to demo
          </Link>
        </section>
      );
    }

    if (
      getAdministrationAccess(session.role, pathname) === "none"
    ) {
      return (
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto size-12 text-amber-600" />

          <h1 className="mt-5 text-2xl font-bold">
            Access restricted
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Your selected demonstration role does not
            have access to this administration module.
          </p>

          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="size-4" />
            Return to dashboard
          </Link>

          <p className="mt-5 text-xs text-slate-500">
            Demonstration access controls only.
            Not production authentication or security.
          </p>
        </section>
      );
    }
  }

  if (
    pathname !== "/dashboard" ||
    !session ||
    session.role === "HOSPITAL_ADMIN"
  ) {
    return <>{children}</>;
  }

  if (session.role === "DOCTOR") {
    return <DoctorWorkspace session={session} />;
  }

  return <RoleWorkspace session={session} />;
}
