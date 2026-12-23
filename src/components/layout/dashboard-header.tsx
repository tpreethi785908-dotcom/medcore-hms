"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LogOut, LogIn } from "lucide-react";

import { useDemoSession } from "@/hooks/use-demo-session";
import { clearDemoSession } from "@/features/auth/demo-session";
import { ROLE_DEFINITIONS } from "@/constants/roles";

type HeaderProps = {
  sidebarOpen: boolean;
  onMenuClick: () => void;
};

export function DashboardHeader({
  sidebarOpen,
  onMenuClick,
}: HeaderProps) {
  const router = useRouter();
  const session = useDemoSession();
  const [error, setError] = useState("");

  const role = session?.role ?? "HOSPITAL_ADMIN";
  const name = session?.name ?? "Guest preview";

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  function handleLogout() {
    try {
      clearDemoSession();
      router.replace("/login");
    } catch {
      setError("Unable to clear the demonstration session.");
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex min-h-20 min-w-0 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            aria-controls="medcore-sidebar"
            className="shrink-0 rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            onClick={onMenuClick}
          >
            <Menu size={24} />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {ROLE_DEFINITIONS[role].label}
            </p>
            <p className="hidden text-xs text-slate-500 sm:block">
              MedCore demonstration workspace
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          <Link
            href="/"
            className="text-xs font-medium text-teal-700 hover:underline sm:text-sm"
          >
            Home
          </Link>

          <div className="hidden max-w-36 text-right md:block">
            <p className="truncate text-sm font-semibold text-slate-900">
              {name}
            </p>
            <p className="text-xs text-slate-500">
              Demo profile
            </p>
          </div>

          <div
            title={name}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white sm:flex sm:h-10 sm:w-10"
          >
            {initials}
          </div>

          {session ? (
            <button
              type="button"
              aria-label="Sign out"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 p-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 p-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              <LogIn size={18} />
              Sign in
            </Link>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="px-4 pb-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </header>
  );
}