import Image from "next/image";
import {
  ArrowRight,
  Activity,
  HeartPulse,
  Users,
  CalendarDays,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";

import { BRAND } from "@/constants/brand";

const statistics = [
  { label: "Total Patients", value: "2,480", icon: Users },
  { label: "Active Doctors", value: "86", icon: HeartPulse },
  { label: "Appointments", value: "124", icon: CalendarDays },
  { label: "Bed Occupancy", value: "78%", icon: Activity },
];

const features = [
  {
    title: "Patient Management",
    description:
      "Organize patient profiles, medical records and healthcare information.",
    icon: Users,
  },
  {
    title: "Appointment Scheduling",
    description:
      "Coordinate consultations, doctor availability and appointment workflows.",
    icon: CalendarDays,
  },
  {
    title: "Hospital Administration",
    description:
      "Manage departments, staff and hospital operations from one interface.",
    icon: LayoutDashboard,
  },
  {
    title: "Connected Clinical Care",
    description:
      "Explore medical records, prescriptions and laboratory workflows.",
    icon: HeartPulse,
  },
  {
    title: "Operational Analytics",
    description:
      "Visualize hospital performance through clear and interactive dashboards.",
    icon: Activity,
  },
  {
    title: "Role-Based Workspaces",
    description:
      "Dedicated interface designs for nine healthcare and administrative roles.",
    icon: CheckCircle2,
  },
];

const weeklyActivity = [42, 68, 52, 85, 65, 94, 76];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* Navigation */}

      <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-md">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5 lg:px-8"
        >
          <a href="#" className="flex items-center gap-3">
            <Image
              src="/branding/medcore-mark.svg"
              alt=""
              width={44}
              height={44}
              priority
            />
            <div>
              <span className="block text-xl font-bold tracking-tight">
                MedCore
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.18em] text-primary">
                HOSPITAL MANAGEMENT
              </span>
            </div>
          </a>

          <div className="flex items-center gap-5 text-sm font-medium">
            <a href="#features" className="hover:text-primary">
              Features
            </a>
            <a href="#preview" className="hover:text-primary">
              Preview
            </a>
          </div>

          <a
            href="#preview"
            className="hidden items-center gap-2 rounded-control bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover md:inline-flex"
          >
            Explore Platform
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </header>

      {/* Hero Section */}

      <section className="medcore-gradient relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 hidden h-96 w-96 rounded-full border-[60px] border-white/5 lg:block"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-28">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium tracking-wide text-teal-100">
              <Activity size={15} aria-hidden="true" />
              MODERN HEALTHCARE MANAGEMENT
            </span>

            <h1 className="mt-7 text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Connected Care.
              <span className="mt-2 block text-teal-300">
                Smarter Management.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              Bring hospital operations, patient management,
              appointments and clinical workflows together
              in one modern digital workspace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <a
                href="/dashboard"
                className="inline-flex items-center gap-3 rounded-control bg-white px-6 py-3.5 font-semibold text-teal-800 transition-colors hover:bg-teal-50"
              >
                Explore Dashboard
                <ArrowRight size={18} aria-hidden="true" />
              </a>

              <a
                href="#features"
                className="rounded-control border border-white/30 px-6 py-3.5 font-semibold transition-colors hover:bg-white/10"
              >
                View Features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-teal-100">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} aria-hidden="true" />
                Responsive Design
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} aria-hidden="true" />
                9 User Roles
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} aria-hidden="true" />
                15 Planned Modules
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}

          <div
            id="preview"
            className="scroll-mt-36 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-2xl sm:p-5"
          >
            <div className="rounded-xl bg-slate-50 p-4 text-slate-900 sm:p-6">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Hospital Overview
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    Operations Dashboard
                  </h2>
                </div>

                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                  Demo Data
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {statistics.map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      key={item.label}
                      className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
                    >
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                        <Icon size={19} aria-hidden="true" />
                      </div>
                      <p className="text-xl font-bold sm:text-2xl">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {item.label}
                      </p>
                    </article>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">
                    Weekly Activity
                  </h3>
                  <span className="text-xs text-slate-500">
                    Sample appointments
                  </span>
                </div>

                <div
                  role="img"
                  aria-label="Illustrative weekly appointments: Monday 42, Tuesday 68, Wednesday 52, Thursday 85, Friday 65, Saturday 94, Sunday 76."
                  className="mt-5 flex h-32 items-end gap-2 sm:gap-4"
                >
                  {weeklyActivity.map((value, index) => (
                    <div
                      key={weekdays[index]}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div
                        className="w-full max-w-9 rounded-t-md bg-gradient-to-t from-teal-700 to-teal-400"
                        style={{ height: `${value * 0.8}%` }}
                      />
                      <span className="text-[10px] text-slate-500">
                        {weekdays[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-teal-50 p-3 text-xs font-medium text-teal-800">
                <span className="h-2 w-2 rounded-full bg-teal-600" />
                Illustrative hospital management preview
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Summary */}

      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 text-center md:grid-cols-4 lg:px-8">
          {[
            ["15", "Planned Modules"],
            ["9", "User Roles"],
            ["100%", "Frontend Scope"],
            ["1", "Unified Platform"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-3xl font-bold text-primary">
                {value}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}

      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-36 px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Platform Capabilities
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Designed for modern healthcare
          </h2>

          <p className="mt-4 leading-7 text-muted-foreground">
            Explore the planned workspaces for hospital teams,
            healthcare professionals and patients.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="medcore-card p-7 transition-shadow hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon size={24} aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Call to Action */}

      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="medcore-gradient rounded-3xl px-6 py-12 text-center sm:px-12">
          <HeartPulse
            size={40}
            aria-hidden="true"
            className="mx-auto text-teal-300"
          />

          <h2 className="mt-5 text-3xl font-bold">
            A better connected healthcare workspace
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-200">
            Discover the MedCore HMS frontend demonstration,
            designed around modern hospital management workflows.
          </p>

          <a
            href="#preview"
            className="mt-7 inline-flex items-center gap-2 rounded-control bg-white px-6 py-3 font-semibold text-teal-800 hover:bg-teal-50"
          >
            Explore Platform Preview
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Footer */}

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/branding/medcore-mark.svg"
              alt=""
              width={40}
              height={40}
            />
            <div>
              <p className="font-bold">{BRAND.fullName}</p>
              <p className="text-xs text-muted-foreground">
                {BRAND.tagline}
              </p>
            </div>
          </div>

          <p className="max-w-md text-xs leading-6 text-muted-foreground">
            Frontend demonstration project. All displayed
            hospital statistics are synthetic. Not intended
            for real clinical operations.
          </p>
        </div>
      </footer>

    </main>
  );
}
