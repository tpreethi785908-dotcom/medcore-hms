"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  CalendarDays,
  Pill,
  FlaskConical,
  Receipt,
  CheckCheck,
  ShieldAlert,
} from "lucide-react";
import { useDemoSession } from "@/hooks/use-demo-session";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

type Category =
  | "Appointments"
  | "Prescriptions"
  | "Laboratory"
  | "Billing";

interface DemoNotification {
  id: string;
  patientId: string;
  hospitalId: string;
  category: Category;
  title: string;
  message: string;
  date: string;
}

const categoryIcons = {
  Appointments: CalendarDays,
  Prescriptions: Pill,
  Laboratory: FlaskConical,
  Billing: Receipt,
};

const categories: Category[] = [
  "Appointments",
  "Prescriptions",
  "Laboratory",
  "Billing",
];

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export function NotificationCenter() {
  const session = useDemoSession();

  const [patients] = useClinicalData("patients");
  const [hospitals] = useAdministrationData("hospitals");
  const [appointments] = useConsultationData("appointments");
  const [prescriptions] = useConsultationData("prescriptions");
  const [labOrders] = useHospitalServicesData("labOrders");
  const [invoices] = useHospitalServicesData("invoices");
  const [payments] = useHospitalServicesData("payments");

  const [category, setCategory] = useState("All");
  const [filter, setFilter] = useState("All");
  const [selection, setSelection] = useState<{
    sessionId: number;
    patientId: string;
  } | null>(null);

  const [readByScope, setReadByScope] = useState<
    Record<string, string[]>
  >({});

  const eligiblePatients = patients.filter(
    (patient) =>
      patient.status === "Active" &&
      hospitals.some(
        (hospital) =>
          hospital.id === patient.hospitalId &&
          hospital.status === "Active"
      )
  );

  const selectedPatient =
    session && selection?.sessionId === session.createdAt
      ? eligiblePatients.find(
          (patient) => patient.id === selection.patientId
        )
      : undefined;

  const role = session?.role;

  const scope = session
    ? `${session.createdAt}:${session.role}:${selectedPatient?.id ?? "staff"}`
    : "signed-out";

  const readIds = readByScope[scope] ?? [];

  const notifications: DemoNotification[] = [
    ...appointments.map(
      (item): DemoNotification => ({
        id: `appointment:${item.id}:${item.status}`,
        patientId: item.patientId,
        hospitalId: item.hospitalId,
        category: "Appointments",
        title: "Appointment status update",
        message: `${item.type} on ${item.date}: ${item.status.replaceAll("_", " ")}.`,
        date: item.createdAt,
      })
    ),

    ...prescriptions
      .filter((item) => item.status === "Issued")
      .map(
        (item): DemoNotification => ({
          id: `prescription:${item.id}`,
          patientId: item.patientId,
          hospitalId: item.hospitalId,
          category: "Prescriptions",
          title: "Prescription issued",
          message: "An issued demonstration prescription is available.",
          date: item.issuedAt,
        })
      ),

    ...labOrders
      .filter((item) => item.status === "APPROVED")
      .map(
        (item): DemoNotification => ({
          id: `laboratory:${item.id}`,
          patientId: item.patientId,
          hospitalId: item.hospitalId,
          category: "Laboratory",
          title: "Laboratory result approved",
          message: `${item.testName} result is available in the demonstration workspace.`,
          date: item.approvedAt,
        })
      ),

    ...invoices
      .filter((item) => item.status !== "Cancelled")
      .map(
        (item): DemoNotification => ({
          id: `invoice:${item.id}`,
          patientId: item.patientId,
          hospitalId: item.hospitalId,
          category: "Billing",
          title: "Invoice generated",
          message: "A demonstration hospital invoice is available.",
          date: item.createdAt,
        })
      ),

    ...payments.flatMap((payment): DemoNotification[] => {
      const invoice = invoices.find(
        (item) =>
          item.id === payment.invoiceId &&
          item.status !== "Cancelled"
      );

      if (!invoice) return [];

      return [{
        id: `payment:${payment.id}`,
        patientId: invoice.patientId,
        hospitalId: invoice.hospitalId,
        category: "Billing",
        title: "Simulated payment recorded",
        message: `${new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(payment.amount)} recorded as a demonstration payment.`,
        date: payment.paidAt,
      }];
    }),
  ];

  function canView(item: DemoNotification) {
    switch (role) {
      case "SUPER_ADMIN":
        return false;

      case "HOSPITAL_ADMIN":
        return true;

      case "DOCTOR":
        return item.category !== "Billing";

      case "NURSE":
      case "RECEPTIONIST":
        return item.category === "Appointments";

      case "LAB_TECHNICIAN":
        return item.category === "Laboratory";

      case "PHARMACIST":
        return item.category === "Prescriptions";

      case "ACCOUNTANT":
        return item.category === "Billing";

      case "PATIENT":
        return (
          !!selectedPatient &&
          item.patientId === selectedPatient.id &&
          item.hospitalId === selectedPatient.hospitalId
        );

      default:
        return false;
    }
  }

  const allowedNotifications = notifications
    .filter(canView)
    .sort((a, b) => b.date.localeCompare(a.date));

  const unreadCount = allowedNotifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  const visibleNotifications = allowedNotifications.filter(
    (item) =>
      (category === "All" || item.category === category) &&
      (
        filter === "All" ||
        (filter === "Unread" && !readIds.includes(item.id)) ||
        (filter === "Read" && readIds.includes(item.id))
      )
  );

  function markRead(ids: string[]) {
    const allowedIds = new Set(
      allowedNotifications.map((item) => item.id)
    );

    setReadByScope((previous) => ({
      ...previous,
      [scope]: Array.from(
        new Set([
          ...(previous[scope] ?? []),
          ...ids.filter((id) => allowedIds.has(id)),
        ])
      ),
    }));
  }

  if (!session) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto size-12 text-teal-700" />
        <h1 className="mt-4 text-2xl font-bold">
          Demo sign-in required
        </h1>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Sign in to demo
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-teal-700">
          Connected hospital services
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Notification center
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          View demonstration updates from hospital operations.
        </p>
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        In-app demonstration notifications derived from current records.
        No real SMS, email or push messages are sent.
        Read status is temporary for this workspace visit.
      </div>

      {role === "PATIENT" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label
            htmlFor="notification-patient"
            className="block text-sm font-semibold"
          >
            Select fictional patient
          </label>
          <select
            id="notification-patient"
            value={selectedPatient?.id ?? ""}
            onChange={(event) =>
              setSelection({
                sessionId: session.createdAt,
                patientId: event.target.value,
              })
            }
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
          >
            <option value="">Select demonstration profile</option>
            {eligiblePatients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} - {
                  hospitals.find(
                    (hospital) => hospital.id === patient.hospitalId
                  )?.name ?? "Unknown hospital"
                }
              </option>
            ))}
          </select>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total notifications",
            value: allowedNotifications.length,
            icon: Bell,
          },
          {
            label: "Unread notifications",
            value: unreadCount,
            icon: BellRing,
          },
          {
            label: "Read notifications",
            value: allowedNotifications.length - unreadCount,
            icon: CheckCheck,
          },
        ].map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600">{label}</p>
              <Icon className="size-5 text-teal-700" />
            </div>
            <p className="mt-3 text-3xl font-bold">{value}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold">Recent updates</h2>

          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={() =>
              markRead(allowedNotifications.map((item) => item.id))
            }
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3"
            >
              <option>All</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium">
            Read status
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3"
            >
              <option>All</option>
              <option>Unread</option>
              <option>Read</option>
            </select>
          </label>
        </div>

        <div className="mt-6 space-y-3">
          {visibleNotifications.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-8 text-center">
              <Bell className="mx-auto size-9 text-slate-400" />
              <p className="mt-3 font-medium">
                No notifications available
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {role === "SUPER_ADMIN"
                  ? "Patient-level notifications are outside the Super Admin demonstration scope. Platform-level alerts are not simulated."
                  : role === "PATIENT" && !selectedPatient
                    ? "Select a fictional patient to view updates."
                    : "No matching updates for this demonstration role."}
              </p>
            </div>
          ) : (
            visibleNotifications.map((item) => {
              const Icon = categoryIcons[item.category];
              const read = readIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 ${
                    read
                      ? "border-slate-200 bg-white"
                      : "border-teal-200 bg-teal-50/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-3">
                      <Icon className="size-5 text-teal-700" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{item.title}</h3>
                        {!read && (
                          <span className="rounded-full bg-teal-100 px-2 py-1 text-xs font-medium text-teal-800">
                            Unread
                          </span>
                        )}
                      </div>

                      <p className="mt-2 break-words text-sm text-slate-600">
                        {item.message}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {item.category} - {formatDate(item.date)}
                      </p>

                      {!read && (
                        <button
                          type="button"
                          onClick={() => markRead([item.id])}
                          className="mt-3 text-sm font-semibold text-teal-700 hover:underline"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
