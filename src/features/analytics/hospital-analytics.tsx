"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Users,
  Stethoscope,
  CalendarDays,
  BedDouble,
  FlaskConical,
  Package,
  Wallet,
  Receipt,
  ShieldAlert,
} from "lucide-react";
import { useDemoSession } from "@/hooks/use-demo-session";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function money(paise: number) {
  return currency.format(paise / 100);
}

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function percent(value: number, total: number) {
  return total > 0
    ? Math.min(100, Math.max(0, value / total * 100))
    : 0;
}

interface ChartItem {
  label: string;
  value: number;
  color: string;
}

function HorizontalChart({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: ChartItem[];
}) {
  const maximum = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>

      <div className="mt-6 space-y-5">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex justify-between gap-3 text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="font-semibold">{item.value}</span>
            </div>

            <div
              role="meter"
              aria-label={item.label}
              aria-valuemin={0}
              aria-valuemax={maximum}
              aria-valuenow={item.value}
              className="h-3 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{
                  width: `${percent(item.value, maximum)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HospitalAnalytics() {
  const session = useDemoSession();

  const [hospitals] = useAdministrationData("hospitals");
  const [wards] = useAdministrationData("wards");
  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");
  const [appointments] = useConsultationData("appointments");
  const [medicalRecords] = useConsultationData("medicalRecords");
  const [prescriptions] = useConsultationData("prescriptions");
  const [labOrders] = useHospitalServicesData("labOrders");
  const [pharmacyStock] = useHospitalServicesData("pharmacyStock");
  const [invoices] = useHospitalServicesData("invoices");
  const [payments] = useHospitalServicesData("payments");

  const [hospitalFilter, setHospitalFilter] = useState("All");

  const role = session?.role;

  const allowed =
    role === "SUPER_ADMIN" ||
    role === "HOSPITAL_ADMIN" ||
    role === "ACCOUNTANT";

  const showOperations = role !== "ACCOUNTANT";

  function matchesHospital(hospitalId: string) {
    return hospitalFilter === "All" ||
      hospitalId === hospitalFilter;
  }

  const scopedPatients = patients.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status === "Active"
  );

  const scopedDoctors = doctors.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status === "Active"
  );

  const scopedWards = wards.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status === "Active"
  );

  const scopedAppointments = appointments.filter(
    (item) => matchesHospital(item.hospitalId)
  );

  const scopedRecords = medicalRecords.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status === "Finalized"
  );

  const scopedPrescriptions = prescriptions.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status === "Issued"
  );

  const scopedLabOrders = labOrders.filter(
    (item) => matchesHospital(item.hospitalId)
  );

  const scopedStock = pharmacyStock.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.active
  );

  const scopedInvoices = invoices.filter(
    (item) =>
      matchesHospital(item.hospitalId) &&
      item.status !== "Cancelled"
  );

  const invoiceIds = new Set(
    scopedInvoices.map((item) => item.id)
  );

  const scopedPayments = payments.filter(
    (item) => invoiceIds.has(item.invoiceId)
  );

  const totalBeds = scopedWards.reduce(
    (sum, item) => sum + item.totalBeds,
    0
  );

  const occupiedBeds = scopedWards.reduce(
    (sum, item) => sum + item.occupiedBeds,
    0
  );

  const occupancy = percent(occupiedBeds, totalBeds);

  const approvedLabResults = scopedLabOrders.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const today = localDate(new Date());

  const expiredStock = scopedStock.filter(
    (item) => item.expiryDate < today
  ).length;

  const lowStock = scopedStock.filter(
    (item) =>
      item.expiryDate >= today &&
      item.quantity <= item.reorderLevel
  ).length;

  function invoiceTotal(
    invoice: (typeof scopedInvoices)[number]
  ) {
    const subtotal = invoice.items.reduce(
      (sum, item) =>
        sum + Math.round(item.unitPrice * 100) * item.quantity,
      0
    );

    const discounted = Math.max(
      0,
      subtotal - Math.round(invoice.discount * 100)
    );

    return discounted +
      Math.round(discounted * invoice.taxRate / 100);
  }

  const totalBilled = scopedInvoices.reduce(
    (sum, invoice) => sum + invoiceTotal(invoice),
    0
  );

  const totalCollected = scopedPayments.reduce(
    (sum, payment) =>
      sum + Math.round(payment.amount * 100),
    0
  );

  const outstanding = scopedInvoices.reduce(
    (sum, invoice) => {
      const paid = scopedPayments
        .filter((payment) => payment.invoiceId === invoice.id)
        .reduce(
          (amount, payment) =>
            amount + Math.round(payment.amount * 100),
          0
        );

      return sum + Math.max(0, invoiceTotal(invoice) - paid);
    },
    0
  );

  const appointmentStatuses = [
    { status: "PENDING", label: "Pending", color: "bg-amber-500" },
    { status: "CONFIRMED", label: "Confirmed", color: "bg-blue-500" },
    { status: "IN_PROGRESS", label: "In progress", color: "bg-teal-500" },
    { status: "COMPLETED", label: "Completed", color: "bg-green-600" },
    { status: "CANCELLED", label: "Cancelled", color: "bg-red-500" },
  ];

  const appointmentChart = appointmentStatuses.map(
    (item) => ({
      label: item.label,
      color: item.color,
      value: scopedAppointments.filter(
        (appointment) => appointment.status === item.status
      ).length,
    })
  );

  const labStatuses = [
    { status: "ORDERED", label: "Ordered", color: "bg-amber-500" },
    { status: "SAMPLE_COLLECTED", label: "Sample collected", color: "bg-blue-500" },
    { status: "PROCESSING", label: "Processing", color: "bg-indigo-500" },
    { status: "RESULT_READY", label: "Result ready", color: "bg-teal-500" },
    { status: "APPROVED", label: "Approved", color: "bg-green-600" },
    { status: "CANCELLED", label: "Cancelled", color: "bg-red-500" },
  ];

  const labChart = labStatuses.map((item) => ({
    label: item.label,
    color: item.color,
    value: scopedLabOrders.filter(
      (order) => order.status === item.status
    ).length,
  }));

  const invoiceChart = [
    {
      label: "Unpaid",
      color: "bg-amber-500",
      value: scopedInvoices.filter(
        (item) => item.status === "Unpaid"
      ).length,
    },
    {
      label: "Partially paid",
      color: "bg-blue-500",
      value: scopedInvoices.filter(
        (item) => item.status === "Partially paid"
      ).length,
    },
    {
      label: "Paid",
      color: "bg-green-600",
      value: scopedInvoices.filter(
        (item) => item.status === "Paid"
      ).length,
    },
  ];

  const weeklyAppointments = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(`${today}T12:00:00`);

      date.setDate(date.getDate() - (6 - index));

      const key = localDate(date);

      return {
        key,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        value: scopedAppointments.filter(
          (item) => item.date === key
        ).length,
      };
    }
  );

  const weeklyMaximum = Math.max(
    1,
    ...weeklyAppointments.map((item) => item.value)
  );

  if (!allowed) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto size-12 text-teal-700" />

        <h1 className="mt-4 text-2xl font-bold">
          {session ? "Access restricted" : "Demo sign-in required"}
        </h1>

        <p className="mt-3 text-sm text-slate-600">
          Analytics is available to Super Admin,
          Hospital Admin and Accountant demonstration roles.
        </p>

        <Link
          href={session ? "/dashboard" : "/login"}
          className="mt-5 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          {session ? "Return to dashboard" : "Sign in"}
        </Link>
      </section>
    );
  }

  const operationMetrics = [
    {
      label: "Active patients",
      value: scopedPatients.length,
      icon: Users,
    },
    {
      label: "Active doctors",
      value: scopedDoctors.length,
      icon: Stethoscope,
    },
    {
      label: "Total appointments",
      value: scopedAppointments.length,
      icon: CalendarDays,
    },
    {
      label: "Bed occupancy",
      value: `${occupancy.toFixed(1)}%`,
      icon: BedDouble,
    },
    {
      label: "Approved lab results",
      value: approvedLabResults,
      icon: FlaskConical,
    },
    {
      label: "Low or expired stock batches",
      value: lowStock + expiredStock,
      icon: Package,
    },
  ];

  const financialMetrics = [
    {
      label: "Total billed",
      value: money(totalBilled),
      icon: Receipt,
    },
    {
      label: "Total collected",
      value: money(totalCollected),
      icon: Wallet,
    },
    {
      label: "Outstanding balance",
      value: money(outstanding),
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-teal-700">
          Hospital performance overview
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Analytics dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Operational and financial summaries calculated
          from existing demonstration records.
        </p>
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Browser-based demonstration analytics.
        These figures are not actual hospital statistics
        or audited financial information.
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label
          htmlFor="analytics-hospital"
          className="block text-sm font-semibold"
        >
          Filter by hospital
        </label>

        <select
          id="analytics-hospital"
          value={hospitalFilter}
          onChange={(event) =>
            setHospitalFilter(event.target.value)
          }
          className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
        >
          <option value="All">All demonstration hospitals</option>

          {hospitals.map((hospital) => (
            <option key={hospital.id} value={hospital.id}>
              {hospital.name}
            </option>
          ))}
        </select>
      </section>

      {showOperations && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {operationMetrics.map(({ label, value, icon: Icon }) => (
              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-600">{label}</p>
                  <Icon className="size-5 text-teal-700" />
                </div>

                <p className="mt-3 text-2xl font-bold">{value}</p>
              </article>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="size-6 text-teal-700" />
              <div>
                <h2 className="text-lg font-bold">
                  Seven-day appointment volume
                </h2>
                <p className="text-sm text-slate-500">
                  Scheduled dates from the last seven calendar days,
                  including today.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4">
              {weeklyAppointments.map((item) => (
                <div
                  key={item.key}
                  className="flex min-w-0 flex-col items-center gap-2"
                >
                  <span className="text-xs font-semibold">
                    {item.value}
                  </span>

                  <div
                    role="meter"
                    aria-label={`${item.key}: appointments`}
                    aria-valuemin={0}
                    aria-valuemax={weeklyMaximum}
                    aria-valuenow={item.value}
                    className="flex h-40 w-full items-end overflow-hidden rounded-lg bg-slate-50"
                  >
                    <div
                      className="w-full rounded-t-lg bg-teal-600"
                      style={{
                        height: `${percent(
                          item.value,
                          weeklyMaximum
                        )}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs text-slate-500">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <HorizontalChart
              title="Appointment status"
              description="Current consultation lifecycle distribution."
              items={appointmentChart}
            />

            <HorizontalChart
              title="Laboratory workflow"
              description="Current laboratory order distribution."
              items={labChart}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">
                Ward capacity
              </h2>

              <p className="mt-4 text-3xl font-bold">
                {occupiedBeds} / {totalBeds}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Occupied beds in active wards
              </p>

              <div
                role="meter"
                aria-label="Bed occupancy percentage"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={occupancy}
                className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className="h-full rounded-full bg-teal-600"
                  style={{ width: `${occupancy}%` }}
                />
              </div>

              <p className="mt-3 text-sm font-semibold text-teal-700">
                {Math.max(0, totalBeds - occupiedBeds)} beds available
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">
                Clinical and pharmacy summary
              </h2>

              <dl className="mt-5 divide-y divide-slate-200">
                {[
                  ["Finalized medical records", scopedRecords.length],
                  ["Issued prescriptions", scopedPrescriptions.length],
                  ["Active stock batches", scopedStock.length],
                  ["Low or out-of-stock batches", lowStock],
                  ["Expired batches", expiredStock],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3 py-3 text-sm"
                  >
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </>
      )}

      <section>
        <h2 className="mb-4 text-xl font-bold">
          Financial overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          {financialMetrics.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">{label}</p>
                <Icon className="size-5 text-teal-700" />
              </div>

              <p className="mt-3 break-words text-2xl font-bold">
                {value}
              </p>
            </article>
          ))}
        </div>
      </section>

      <HorizontalChart
        title="Invoice payment status"
        description="Current status of non-cancelled demonstration invoices."
        items={invoiceChart}
      />

      <p className="text-xs text-slate-500">
        Operational counts reflect current browser records.
        Financial totals include simulated payments only.
        Demonstration role filters are not production authorization.
      </p>
    </div>
  );
}
