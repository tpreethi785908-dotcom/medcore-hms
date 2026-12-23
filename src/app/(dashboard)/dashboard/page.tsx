import type { Metadata } from "next";
import {
  Users,
  HeartPulse,
  CalendarDays,
  Activity,
  Clock,
  Building2,
  IndianRupee,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Hospital Dashboard",
};

const metrics = [
  {
    label: "Total patients",
    value: "2,480",
    detail: "Registered patients",
    icon: Users,
    color: "bg-teal-50 text-teal-700",
  },
  {
    label: "Active doctors",
    value: "86",
    detail: "Across departments",
    icon: HeartPulse,
    color: "bg-blue-50 text-blue-700",
  },
  {
    label: "Appointments today",
    value: "124",
    detail: "Scheduled visits",
    icon: CalendarDays,
    color: "bg-amber-50 text-amber-700",
  },
  {
    label: "Bed occupancy",
    value: "78%",
    detail: "156 of 200 beds",
    icon: Activity,
    color: "bg-emerald-50 text-emerald-700",
  },
];

const appointments = [
  { day: "Mon", count: 72 },
  { day: "Tue", count: 96 },
  { day: "Wed", count: 84 },
  { day: "Thu", count: 112 },
  { day: "Fri", count: 98 },
  { day: "Sat", count: 124 },
  { day: "Sun", count: 68 },
];

const activity = [
  { title: "New patient registration", detail: "Demo patient 001", time: "09:15 AM" },
  { title: "Appointment confirmed", detail: "General Medicine", time: "09:40 AM" },
  { title: "Laboratory result available", detail: "Demo laboratory order", time: "10:05 AM" },
  { title: "Prescription prepared", detail: "Demo prescription 004", time: "10:30 AM" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-teal-800 p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-200">
          Hospital management overview
        </p>

        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
          Welcome, Hospital Administrator
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-200">
          Monitor hospital operations, clinical activity and
          patient services from one connected workspace.
        </p>

        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-1.5 text-xs text-teal-100">
          Demonstration data
        </span>
      </section>

      <section
        aria-label="Hospital statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-600">
                {metric.label}
              </p>

              <div className={`rounded-xl p-3 ${metric.color}`}>
                <metric.icon size={22} />
              </div>
            </div>

            <p className="mt-3 text-3xl font-bold text-slate-900">
              {metric.value}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {metric.detail}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="text-lg font-semibold">
            Weekly appointments
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sample appointment activity
          </p>

          <div
            role="img"
            aria-label={appointments.map((item) =>
              `${item.day}: ${item.count} appointments`
            ).join(", ")}
            className="mt-6 flex h-56 items-end justify-between gap-2"
          >
            {appointments.map((item) => (
              <div
                key={item.day}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-medium text-slate-600">
                  {item.count}
                </span>

                <div
                  className="w-full max-w-12 rounded-t-lg bg-teal-600"
                  style={{ height: `${item.count / 140 * 75}%` }}
                />

                <span className="text-xs text-slate-500">
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">
            Recent activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sample operational events
          </p>

          <div className="mt-5 divide-y divide-slate-100">
            {activity.map((item) => (
              <div key={item.title} className="flex gap-3 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                  <Clock size={17} />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.detail}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <Building2 className="text-teal-700" size={24} />
          <h2 className="mt-3 font-semibold">Hospital departments</h2>
          <p className="mt-2 text-2xl font-bold">12</p>
          <p className="text-sm text-slate-500">
            Sample operational departments
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <IndianRupee className="text-teal-700" size={24} />
          <h2 className="mt-3 font-semibold">Revenue today</h2>
          <p className="mt-2 text-2xl font-bold">₹1,24,500</p>
          <p className="text-sm text-slate-500">
            Simulated billing revenue
          </p>
        </article>
      </section>

      <footer className="text-center text-xs text-slate-500">
        MedCore HMS · Frontend demonstration · No real patient data
      </footer>
    </div>
  );
}