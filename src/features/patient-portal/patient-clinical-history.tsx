"use client";

import { CalendarDays, ClipboardList } from "lucide-react";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useConsultationData } from "@/hooks/use-consultation-data";

interface PatientClinicalHistoryProps {
  patientId: string;
  hospitalId: string;
}

function formatDate(value: string) {
  if (!value) return "Not recorded";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  );

  if (Number.isNaN(date.getTime())) {
    return "Not recorded";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "CONFIRMED":
      return "bg-blue-100 text-blue-800";
    case "IN_PROGRESS":
      return "bg-teal-100 text-teal-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export function PatientClinicalHistory({
  patientId,
  hospitalId,
}: PatientClinicalHistoryProps) {
  const [doctors] = useClinicalData("doctors");
  const [appointments] = useConsultationData("appointments");
  const [medicalRecords] = useConsultationData("medicalRecords");

  const patientAppointments = appointments
    .filter(
      (item) =>
        item.patientId === patientId &&
        item.hospitalId === hospitalId
    )
    .sort((a, b) =>
      `${b.date} ${b.startTime}`.localeCompare(
        `${a.date} ${a.startTime}`
      )
    );

  const patientRecords = medicalRecords
    .filter(
      (item) =>
        item.patientId === patientId &&
        item.hospitalId === hospitalId &&
        item.status === "Finalized"
    )
    .sort((a, b) =>
      b.recordedAt.localeCompare(a.recordedAt)
    );

  function doctorName(id: string) {
    return doctors.find(
      (doctor) =>
        doctor.id === id &&
        doctor.hospitalId === hospitalId
    )?.name ?? "Doctor not available";
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3">
            <CalendarDays className="size-6 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              Appointment history
            </h2>
            <p className="text-sm text-slate-500">
              {patientAppointments.length} appointment(s)
            </p>
          </div>
        </div>

        {patientAppointments.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No appointments found for this patient.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {patientAppointments.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {doctorName(item.doctorId)}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.type}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}
                  >
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">
                      Appointment date
                    </dt>
                    <dd className="font-medium">
                      {formatDate(item.date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">
                      Consultation time
                    </dt>
                    <dd className="font-medium">
                      {item.startTime} - {item.endTime}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">
                      Reason for consultation
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap break-words">
                      {item.reason || "Not recorded"}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3">
            <ClipboardList className="size-6 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              Medical history
            </h2>
            <p className="text-sm text-slate-500">
              {patientRecords.length} finalized record(s)
            </p>
          </div>
        </div>

        {patientRecords.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No finalized medical records available.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {patientRecords.map((record) => (
              <details
                key={record.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <summary className="cursor-pointer font-semibold text-teal-800">
                  {formatDate(record.recordedAt)}
                  {" - "}
                  {doctorName(record.doctorId)}
                </summary>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    ["Chief complaint", record.chiefComplaint],
                    ["Diagnosis", record.diagnosis],
                    ["Allergies", record.allergies],
                    ["Treatment plan", record.treatmentPlan],
                    ["Follow-up date", formatDate(record.followUpDate)],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-lg bg-slate-50 p-3"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {label}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                        {value || "Not recorded"}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  Fictional medical record for software demonstration.
                  Not a clinical recommendation.
                </p>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
