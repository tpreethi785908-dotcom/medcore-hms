"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Users,
  FlaskConical,
  ClipboardList,
  ArrowRight,
  Stethoscope,
} from "lucide-react";

import type { DemoSession } from "@/features/auth/demo-session";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";
import { useAdministrationData } from "@/hooks/use-administration-data";

function localDate() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function DoctorWorkspace({
  session,
}: {
  session: DemoSession;
}) {
  const [doctors] = useClinicalData("doctors");
  const [patients] = useClinicalData("patients");
  const [hospitals] = useAdministrationData("hospitals");
  const [appointments] = useConsultationData("appointments");
  const [records] = useConsultationData("medicalRecords");
  const [prescriptions] = useConsultationData("prescriptions");
  const [labOrders] = useHospitalServicesData("labOrders");

  const [doctorId, setDoctorId] = useState("");
  const [selectedDate, setSelectedDate] = useState(localDate);
  const [query, setQuery] = useState("");

  const today = localDate();

  const activeDoctors = doctors.filter(
    (doctor) =>
      doctor.status === "Active" &&
      hospitals.some(
        (hospital) =>
          hospital.id === doctor.hospitalId &&
          hospital.status === "Active"
      )
  );

  const doctor =
    activeDoctors.find((item) => item.id === doctorId) ??
    activeDoctors[0];

  const doctorAppointments = appointments.filter(
    (item) =>
      item.doctorId === doctor?.id &&
      item.hospitalId === doctor?.hospitalId
  );

  const doctorRecords = records.filter(
    (item) =>
      item.doctorId === doctor?.id &&
      item.hospitalId === doctor?.hospitalId
  );

  const timeline = doctorAppointments
    .filter((item) => item.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const pendingLabs = labOrders.filter(
    (item) =>
      item.doctorId === doctor?.id &&
      item.hospitalId === doctor?.hospitalId &&
      item.status === "RESULT_READY"
  );

  const followUps = doctorRecords
    .filter(
      (item) =>
        item.status === "Finalized" &&
        item.followUpDate &&
        item.followUpDate >= today
    )
    .sort((a, b) =>
      a.followUpDate.localeCompare(b.followUpDate)
    );

  const recentPrescriptions = prescriptions
    .filter(
      (item) =>
        item.doctorId === doctor?.id &&
        item.hospitalId === doctor?.hospitalId &&
        item.status === "Issued"
    )
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .slice(0, 5);

  const associatedPatients = new Set([
    ...doctorAppointments.map((item) => item.patientId),
    ...doctorRecords.map((item) => item.patientId),
  ]);

  const matchingPatients = patients.filter(
    (item) =>
      item.hospitalId === doctor?.hospitalId &&
      associatedPatients.has(item.id) &&
      `${item.name} ${item.id}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  function patientName(id: string) {
    return patients.find(
      (item) =>
        item.id === id &&
        item.hospitalId === doctor?.hospitalId
    )?.name ?? "Unknown demo patient";
  }

  const metrics = [
    {
      label: "Appointments today",
      value: doctorAppointments.filter(
        (item) =>
          item.date === today &&
          item.status !== "CANCELLED"
      ).length,
      icon: CalendarDays,
    },
    {
      label: "Completed today",
      value: doctorAppointments.filter(
        (item) =>
          item.date === today &&
          item.status === "COMPLETED"
      ).length,
      icon: ClipboardList,
    },
    {
      label: "Pending lab approvals",
      value: pendingLabs.length,
      icon: FlaskConical,
    },
    {
      label: "Upcoming follow-ups",
      value: followUps.length,
      icon: Users,
    },
  ];

  const links = [
    ["Appointments", "/appointments"],
    ["Patients", "/patients"],
    ["Medical records", "/medical-records"],
    ["Prescriptions", "/prescriptions"],
    ["Laboratory", "/laboratory"],
  ];

  return (
    <div className="space-y-6">
      <section className="medcore-gradient rounded-2xl p-6 sm:p-8">
        <Stethoscope className="size-8" aria-hidden="true" />
        <p className="mt-4 text-sm text-teal-100">
          Clinical workspace
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Welcome, {session.name}
        </h1>
        <p className="mt-3 text-sm text-teal-100">
          Review appointments, patient records and clinical services.
        </p>
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Synthetic browser data only. Selecting a doctor is a
        demonstration filter, not identity verification or
        secure clinical access.
      </div>

      <section className="medcore-card p-5">
        <label htmlFor="workspace-doctor" className="text-sm font-semibold">
          Select demonstration doctor
        </label>
        <select
          id="workspace-doctor"
          value={doctor?.id ?? ""}
          onChange={(event) => setDoctorId(event.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        >
          {!doctor && <option value="">No active doctors</option>}
          {activeDoctors.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} - {item.specialization}
            </option>
          ))}
        </select>
        {doctor && (
          <p className="mt-3 text-sm text-slate-600">
            {hospitals.find(
              (item) => item.id === doctor.hospitalId
            )?.name}
          </p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <article key={label} className="medcore-card p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600">{label}</p>
              <Icon className="size-5 text-teal-700" aria-hidden="true" />
            </div>
            <p className="mt-4 text-3xl font-bold">{value}</p>
          </article>
        ))}
      </section>

      <section className="medcore-card p-5">
        <h2 className="text-lg font-bold">Quick access</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold hover:border-teal-500"
            >
              {label}
              <ArrowRight className="size-4 text-teal-700" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="medcore-card p-5">
          <h2 className="text-lg font-bold">Appointment timeline</h2>
          <label htmlFor="timeline-date" className="mt-4 block text-sm font-medium">
            Appointment date
          </label>
          <input
            id="timeline-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          />

          <div className="mt-4 divide-y divide-slate-200">
            {timeline.length === 0 && (
              <p className="py-4 text-sm text-slate-500">
                No appointments on the selected date.
              </p>
            )}
            {timeline.map((item) => (
              <article key={item.id} className="py-4">
                <p className="text-xs font-semibold text-teal-700">
                  {item.startTime} - {item.endTime}
                </p>
                <p className="mt-1 font-semibold">
                  {patientName(item.patientId)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {item.type} - {item.status.replaceAll("_", " ")}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="medcore-card p-5">
          <h2 className="text-lg font-bold">Patient lookup</h2>
          <label htmlFor="doctor-patient-search" className="mt-4 block text-sm font-medium">
            Search associated patients
          </label>
          <input
            id="doctor-patient-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Patient name or ID"
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          />
          <div className="mt-4 divide-y divide-slate-200">
            {matchingPatients.length === 0 && (
              <p className="py-4 text-sm text-slate-500">
                No matching associated patients.
              </p>
            )}
            {matchingPatients.slice(0, 10).map((item) => (
              <article key={item.id} className="py-3">
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-slate-500">{item.id}</p>
              </article>
            ))}
          </div>
          <Link href="/patients" className="mt-4 inline-block text-sm font-semibold text-teal-700">
            Open patient directory
          </Link>
        </section>

        <section className="medcore-card p-5">
          <h2 className="text-lg font-bold">Pending laboratory approvals</h2>
          <div className="mt-4 divide-y divide-slate-200">
            {pendingLabs.length === 0 && (
              <p className="py-4 text-sm text-slate-500">
                No laboratory results awaiting approval.
              </p>
            )}
            {pendingLabs.slice(0, 5).map((item) => (
              <article key={item.id} className="py-3">
                <p className="font-semibold">{item.testName}</p>
                <p className="text-sm text-slate-600">
                  {patientName(item.patientId)} - {item.priority}
                </p>
              </article>
            ))}
          </div>
          <Link href="/laboratory" className="mt-4 inline-block text-sm font-semibold text-teal-700">
            Review laboratory results
          </Link>
        </section>

        <section className="medcore-card p-5">
          <h2 className="text-lg font-bold">Upcoming follow-ups</h2>
          <div className="mt-4 divide-y divide-slate-200">
            {followUps.length === 0 && (
              <p className="py-4 text-sm text-slate-500">
                No upcoming follow-up recommendations.
              </p>
            )}
            {followUps.slice(0, 5).map((item) => (
              <article key={item.id} className="py-3">
                <p className="font-semibold">
                  {patientName(item.patientId)}
                </p>
                <p className="text-sm text-slate-600">
                  Recommended date: {item.followUpDate}
                </p>
              </article>
            ))}
          </div>
          <Link href="/medical-records" className="mt-4 inline-block text-sm font-semibold text-teal-700">
            View medical records
          </Link>
        </section>
      </div>

      <section className="medcore-card p-5">
        <h2 className="text-lg font-bold">Recent prescriptions</h2>
        <div className="mt-4 divide-y divide-slate-200">
          {recentPrescriptions.length === 0 && (
            <p className="py-4 text-sm text-slate-500">
              No issued prescriptions for this doctor.
            </p>
          )}
          {recentPrescriptions.map((item) => (
            <article key={item.id} className="flex flex-wrap justify-between gap-3 py-4">
              <div>
                <p className="font-semibold">
                  {patientName(item.patientId)}
                </p>
                <p className="text-sm text-slate-600">
                  {item.items.length} medicine items
                </p>
              </div>
              <p className="text-sm text-slate-500">
                {item.issuedAt.slice(0, 10)}
              </p>
            </article>
          ))}
        </div>
        <Link href="/prescriptions" className="mt-4 inline-block text-sm font-semibold text-teal-700">
          Open prescriptions
        </Link>
      </section>
    </div>
  );
}
