import {
  Activity,
  ClipboardList,
  LayoutDashboard,
  CalendarDays,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ROLE_DEFINITIONS } from "@/constants/roles";
import { ROLE_WORKSPACES } from "@/data/role-workspaces";
import type { DemoSession } from "@/features/auth/demo-session";

const metricIcons = [
  Activity,
  CalendarDays,
  ClipboardList,
  Layers,
];

export function RoleWorkspace({
  session,
}: {
  session: DemoSession;
}) {
  const workspace = ROLE_WORKSPACES[session.role];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-slate-950 to-teal-800 p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
          {workspace.title}
        </p>

        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
          Welcome, {session.name}
        </h1>

        <p className="mt-2 text-sm text-slate-200">
          {ROLE_DEFINITIONS[session.role].label}
        </p>

        <p className="mt-3 max-w-2xl text-sm text-slate-300">
          {workspace.description}
        </p>

        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs">
          Synthetic demonstration data
        </span>
      </section>

      <section
        aria-label="Workspace statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {workspace.metrics.map((metric, index) => {
          const Icon = metricIcons[index];

          return (
            <article
              key={metric.label}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-slate-600">
                  {metric.label}
                </p>

                <span className="rounded-lg bg-teal-50 p-2 text-teal-700">
                  <Icon size={20} />
                </span>
              </div>

              <p className="mt-4 break-words text-2xl font-bold text-slate-900">
                {metric.value}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {metric.description}
              </p>
            </article>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Workspace activities
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sample tasks relevant to your selected role.
          </p>

          <div className="mt-5 divide-y divide-slate-100">
            {workspace.tasks.map((task) => (
              <div
                key={task.title}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {task.status === "Completed" ? (
                    <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
                  ) : (
                    <Clock size={19} className="shrink-0 text-teal-600" />
                  )}

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {task.description}
                    </p>
                  </div>
                </div>

                <Badge
                  variant={
                    task.status === "Completed"
                      ? "success"
                      : task.status === "Pending"
                        ? "warning"
                        : "info"
                  }
                >
                  {task.status}
                </Badge>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Workspace modules
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Planned features for your selected role.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {workspace.modules.map((module) => (
              <div
                key={module}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <LayoutDashboard
                  size={22}
                  className="text-teal-700"
                />

                <p className="mt-3 text-sm font-semibold text-slate-900">
                  {module}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Planned module
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="rounded-xl border border-teal-100 bg-teal-50 p-4 text-xs leading-relaxed text-teal-900">
        This workspace uses fictional data. Role selection is a
        frontend demonstration and does not enforce real permissions.
      </footer>
    </div>
  );
}