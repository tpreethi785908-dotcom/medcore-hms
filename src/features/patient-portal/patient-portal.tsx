"use client";

import { useState } from "react";
import { PatientClinicalHistory } from "./patient-clinical-history";
import { PatientServiceHistory } from "./patient-service-history";
import Link from "next/link";
import {
  UserRound,
  CalendarDays,
  ClipboardList,
  Pill,
  Receipt,
  ShieldAlert,
  Hospital,
} from "lucide-react";
import { useDemoSession } from "@/hooks/use-demo-session";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function money(value: number) {
  return currency.format(value);
}

export function PatientPortal() {
  const session = useDemoSession();

  const [patients] = useClinicalData("patients");
  const [hospitals] = useAdministrationData("hospitals");
  const [appointments] = useConsultationData("appointments");
  const [medicalRecords] = useConsultationData("medicalRecords");
  const [prescriptions] = useConsultationData("prescriptions");
  const [invoices] = useHospitalServicesData("invoices");
  const [payments] = useHospitalServicesData("payments");

  const [selection, setSelection] = useState<{
    sessionId: number;
    patientId: string;
  } | null>(null);

  const allowed =
    session?.role === "PATIENT" ||
    session?.role === "HOSPITAL_ADMIN";

  const eligiblePatients = patients.filter(
    (patient) =>
      patient.status === "Active" &&
      hospitals.some(
        (hospital) =>
          hospital.id === patient.hospitalId &&
          hospital.status === "Active"
      )
  );

  const selectedId =
    session && selection?.sessionId === session.createdAt
      ? selection.patientId
      : "";

  const patient = eligiblePatients.find(
    (item) => item.id === selectedId
  );

  const hospital = hospitals.find(
    (item) => item.id === patient?.hospitalId
  );

  const patientAppointments = patient
    ? appointments.filter(
        (item) =>
          item.patientId === patient.id &&
          item.hospitalId === patient.hospitalId
      )
    : [];

  const patientRecords = patient
    ? medicalRecords.filter(
        (item) =>
          item.patientId === patient.id &&
          item.hospitalId === patient.hospitalId &&
          item.status === "Finalized"
      )
    : [];

  const patientPrescriptions = patient
    ? prescriptions.filter(
        (item) =>
          item.patientId === patient.id &&
          item.hospitalId === patient.hospitalId &&
          item.status === "Issued"
      )
    : [];

  const patientInvoices = patient
    ? invoices.filter(
        (item) =>
          item.patientId === patient.id &&
          item.hospitalId === patient.hospitalId &&
          item.status !== "Cancelled"
      )
    : [];

  const outstanding = patientInvoices.reduce((sum, invoice) => {
    const subtotal = invoice.items.reduce(
      (total, item) =>
        total + Math.round(item.unitPrice * 100) * item.quantity,
      0
    );

    const discounted = Math.max(
      0,
      subtotal - Math.round(invoice.discount * 100)
    );

    const total =
      discounted + Math.round(discounted * invoice.taxRate / 100);

    const paid = payments
      .filter((payment) => payment.invoiceId === invoice.id)
      .reduce(
        (amount, payment) =>
          amount + Math.round(payment.amount * 100),
        0
      );

    return sum + Math.max(0, total - paid);
  }, 0) / 100;

  if (!allowed) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto size-12 text-teal-700" />
        <h1 className="mt-4 text-2xl font-bold">
          {session ? "Access restricted" : "Demo sign-in required"}
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Select the Patient or Hospital Admin demonstration role.
        </p>
        <Link
          href={session ? "/dashboard" : "/login"}
          className="mt-6 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          {session ? "Return to dashboard" : "Sign in"}
        </Link>
      </section>
    );
  }

  const metrics = [
    {
      label: "Appointments",
      value: patientAppointments.length,
      icon: CalendarDays,
    },
    {
      label: "Finalized medical records",
      value: patientRecords.length,
      icon: ClipboardList,
    },
    {
      label: "Issued prescriptions",
      value: patientPrescriptions.length,
      icon: Pill,
    },
    {
      label: "Outstanding balance",
      value: money(outstanding),
      icon: Receipt,
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-teal-700">
          Connected patient services
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Patient portal
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          View fictional patient information and hospital services.
        </p>
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. Patient selection is a software preview,
        not identity verification or secure access to medical records.
        Do not enter real patient information.
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="portal-patient"
          className="block text-sm font-semibold"
        >
          Select fictional patient profile
        </label>

        <select
          id="portal-patient"
          value={patient?.id ?? ""}
          onChange={(event) => {
            if (session) {
              setSelection({
                sessionId: session.createdAt,
                patientId: event.target.value,
              });
            }
          }}
          className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
        >
          <option value="">Select a demonstration patient</option>
          {eligiblePatients.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} - {
                hospitals.find(
                  (entry) => entry.id === item.hospitalId
                )?.name ?? "Unknown hospital"
              }
            </option>
          ))}
        </select>
      </section>

      {!patient ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <UserRound className="mx-auto size-12 text-teal-700" />
          <h2 className="mt-4 text-lg font-semibold">
            Select a patient to continue
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Patient-specific demonstration information will appear here.
          </p>
        </section>
      ) : (
        <>
          <section className="rounded-2xl bg-gradient-to-br from-slate-900 to-teal-800 p-6 text-white shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <div className="rounded-2xl bg-white/15 p-4">
                <UserRound className="size-9" />
              </div>
              <div>
                <p className="text-sm text-teal-100">
                  Welcome to your demonstration workspace
                </p>
                <h2 className="mt-1 text-2xl font-bold">
                  {patient.name}
                </h2>
                <p className="mt-2 flex items-center gap-2 text-sm text-teal-100">
                  <Hospital className="size-4" />
                  {hospital?.name ?? "Unknown hospital"}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon }) => (
              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-slate-600">{label}</p>
                  <Icon className="size-5 text-teal-700" />
                </div>
                <p className="mt-3 text-2xl font-bold">{value}</p>
              </article>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Patient profile</h2>

            <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Patient ID", patient.id],
                ["Full name", patient.name],
                ["Date of birth", patient.dateOfBirth],
                ["Gender", patient.gender],
                ["Blood group", patient.bloodGroup],
                ["Phone", patient.phone],
                ["Email", patient.email],
                ["Address", patient.address],
                ["Emergency contact", patient.emergencyContact],
                ["Registered on", patient.registeredOn],
                ["Hospital", hospital?.name],
                ["Status", patient.status],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-900">
                    {value || "Not provided"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <PatientClinicalHistory
            patientId={patient.id}
            hospitalId={patient.hospitalId}
          />

          <PatientServiceHistory
            patientId={patient.id}
            hospitalId={patient.hospitalId}
          />
        </>
      )}
    </div>
  );
}
