"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  Building2,
  Layers,
  HeartPulse,
  Users,
  CalendarDays,
  ClipboardList,
  Pill,
  FlaskConical,
  Package,
  Receipt,
  Bell,
  UserRound,
  Settings,
  X,
} from "lucide-react";
import { getRoleNavigation } from "@/constants/navigation";
import { useDemoSession } from "@/hooks/use-demo-session";
import { ROLE_DEFINITIONS } from "@/constants/roles";
import { cn } from "@/lib/utils";

const icons = {
  dashboard: LayoutDashboard,
  analytics: Activity,
  hospital: Building2,
  departments: Layers,
  doctors: HeartPulse,
  patients: Users,
  appointments: CalendarDays,
  records: ClipboardList,
  prescriptions: Pill,
  laboratory: FlaskConical,
  pharmacy: Package,
  billing: Receipt,
  notifications: Bell,
  portal: UserRound,
  settings: Settings,
};

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const session = useDemoSession();
  const role = session?.role ?? "HOSPITAL_ADMIN";
  const groups = getRoleNavigation(role);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={-1}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="medcore-sidebar"
        aria-label="MedCore navigation sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-64 max-w-[calc(100vw-2rem)] flex-col overflow-hidden bg-slate-900 text-white transition-transform",
          open ? "translate-x-0" : "-translate-x-full invisible",
          "lg:visible lg:translate-x-0"
        )}
      >
        <div className="flex min-h-20 shrink-0 items-center gap-2 border-b border-white/10 px-3 py-3">
          <Image
            src="/branding/medcore-mark.svg"
            alt=""
            width={36}
            height={36}
            className="shrink-0"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate whitespace-nowrap text-sm font-bold leading-tight">MedCore HMS</p>
            <p className="mt-1 break-words text-[10px] leading-tight text-slate-400">
              {ROLE_DEFINITIONS[role].label} workspace
            </p>
          </div>

          <button
            type="button"
            id="medcore-sidebar-close"
            aria-label="Close sidebar"
            className="shrink-0 rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <nav
          aria-label="Hospital navigation"
          className="medcore-scrollbar min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto overscroll-contain p-3"
        >
          {groups.map((group) => (
            <section key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = icons[item.icon];
                  const active = pathname === item.href;
                  const ready = "ready" in item && item.ready;

                  const content = (
                    <>
                      <Icon size={18} className="shrink-0" />
                      <span className="min-w-0 flex-1 break-words">{item.label}</span>
                      {!ready && (
                        <span className="text-[9px] text-slate-400">
                          Soon
                        </span>
                      )}
                    </>
                  );

                  const style = cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                    active
                      ? "bg-teal-700 font-semibold text-white"
                      : "text-slate-300",
                    ready && !active && "hover:bg-white/10",
                    !ready && "opacity-75"
                  );

                  return ready ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={style}
                      onClick={onClose}
                    >
                      {content}
                    </Link>
                  ) : (
                    <span
                      key={item.href}
                      aria-disabled="true"
                      className={style}
                    >
                      {content}
                    </span>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs font-semibold text-teal-300">
              Demonstration workspace
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Synthetic data only
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}