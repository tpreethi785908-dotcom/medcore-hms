"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;

    const desktop = window.matchMedia("(min-width: 1024px)");

    if (desktop.matches) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      document.getElementById("medcore-sidebar-close")?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setSidebarOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const sidebar = document.getElementById("medcore-sidebar");

      const focusable = Array.from(
        sidebar?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]'
        ) ?? []
      ).filter((element) => element.getClientRects().length > 0);

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;

      const active = document.activeElement;

      if (!sidebar?.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function handleResize(event: MediaQueryListEvent) {
      if (event.matches) {
        setSidebarOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleResize);

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleResize);

      if (
        !desktop.matches &&
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-dvh min-w-0 bg-slate-100 text-slate-900">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-dvh min-w-0 lg:ml-64">
        <DashboardHeader
          sidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main
          id="dashboard-content"
          className="mx-auto w-full min-w-0 max-w-[1600px] p-3 sm:p-6 lg:p-8"
        >
          <DashboardWorkspace>{children}</DashboardWorkspace>
        </main>
      </div>
    </div>
  );
}