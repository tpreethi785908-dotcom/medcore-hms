"use client";

import { useState, type FormEvent } from "react";
import {
  ClipboardList,
  FileText,
  CheckCircle2,
  Plus,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type {
  MedicalRecord,
  VitalSigns,
} from "@/types/consultation";

const vitalFields: {
  key: keyof VitalSigns;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  {
    key: "temperatureC",
    label: "Temperature (C)",
    min: 20,
    max: 50,
    step: 0.1,
  },
  {
    key: "pulseBpm",
    label: "Pulse (bpm)",
    min: 0,
    max: 350,
    step: 1,
  },
  {
    key: "systolicBp",
    label: "Systolic BP (mmHg)",
    min: 0,
    max: 350,
    step: 1,
  },
  {
    key: "diastolicBp",
    label: "Diastolic BP (mmHg)",
    min: 0,
    max: 250,
    step: 1,
  },
  {
    key: "oxygenSaturation",
    label: "Oxygen saturation (%)",
    min: 0,
    max: 100,
    step: 1,
  },
  {
    key: "weightKg",
    label: "Weight (kg)",
    min: 0.1,
    max: 700,
    step: 0.1,
  },
];

const noteFields = [
  { key: "chiefComplaint", label: "Chief complaint" },
  { key: "clinicalNotes", label: "Clinical notes" },
  { key: "diagnosis", label: "Diagnosis" },
  { key: "allergies", label: "Allergies" },
  { key: "treatmentPlan", label: "Treatment plan" },
] as const;

function emptyRecord(): MedicalRecord {
  return {
    id: "",
    appointmentId: "",
    hospitalId: "",
    patientId: "",
    doctorId: "",
    recordedAt: "",
    chiefComplaint: "",
    vitals: {
      temperatureC: null,
      pulseBpm: null,
      systolicBp: null,
      diastolicBp: null,
      oxygenSaturation: null,
      weightKg: null,
    },
    clinicalNotes: "",
    diagnosis: "",
    allergies: "",
    treatmentPlan: "",
    followUpDate: "",
    status: "Draft",
  };
}

export function MedicalRecordManagement() {
  const session = useDemoSession();

  const [records, setRecords] =
    useConsultationData("medicalRecords");

  const [appointments] =
    useConsultationData("appointments");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");

  const [draft, setDraft] =
    useState<MedicalRecord | null>(null);

  const [viewId, setViewId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const role = session?.role;

  const canManage = role === "DOCTOR";

  const canRead =
    canManage ||
    role === "HOSPITAL_ADMIN" ||
    role === "NURSE";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const doctorName = (id: string) =>
    doctors.find((item) => item.id === id)?.name ??
    "Unavailable doctor";

  const eligibleAppointments = appointments.filter(
    (item) =>
      ["IN_PROGRESS", "COMPLETED"].includes(item.status) &&
      !records.some(
        (record) =>
          record.appointmentId === item.id &&
          record.id !== draft?.id
      )
  );

  const filtered = records.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      [
        item.id,
        patientName(item.patientId),
        doctorName(item.doctorId),
        item.chiefComplaint,
        item.diagnosis,
      ].some((value) =>
        value.toLowerCase().includes(query)
      ) &&
      (
        statusFilter === "all" ||
        item.status === statusFilter
      )
    );
  });

  const viewed = records.find(
    (item) => item.id === viewId
  );

  function selectAppointment(id: string) {
    if (!draft || draft.id) return;

    const appointment = eligibleAppointments.find(
      (item) => item.id === id
    );

    setDraft({
      ...draft,
      appointmentId: appointment?.id ?? "",
      hospitalId: appointment?.hospitalId ?? "",
      patientId: appointment?.patientId ?? "",
      doctorId: appointment?.doctorId ?? "",
    });
  }

  function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage || !draft) return;

    const appointment = appointments.find(
      (item) =>
        item.id === draft.appointmentId &&
        ["IN_PROGRESS", "COMPLETED"].includes(item.status)
    );

    if (!appointment) {
      setError("Select an eligible consultation.");
      return;
    }

    if (draft.chiefComplaint.trim().length < 3) {
      setError("Enter a fictional chief complaint.");
      return;
    }

    if (
      draft.status === "Finalized" &&
      (
        !draft.diagnosis.trim() ||
        !draft.treatmentPlan.trim()
      )
    ) {
      setError(
        "Diagnosis and treatment plan are required to finalize."
      );
      return;
    }

    for (const field of vitalFields) {
      const value = draft.vitals[field.key];

      if (
        value !== null &&
        (
          !Number.isFinite(value) ||
          value < field.min ||
          value > field.max ||
          (field.step === 1 && !Number.isInteger(value))
        )
      ) {
        setError(`Check ${field.label}.`);
        return;
      }
    }

    const { systolicBp, diastolicBp } = draft.vitals;

    if (
      systolicBp !== null &&
      diastolicBp !== null &&
      systolicBp < diastolicBp
    ) {
      setError(
        "Systolic BP cannot be lower than diastolic BP."
      );
      return;
    }

    if (
      draft.followUpDate &&
      draft.followUpDate < appointment.date
    ) {
      setError(
        "Follow-up cannot precede the consultation date."
      );
      return;
    }

    const record: MedicalRecord = {
      ...draft,
      id: draft.id || `EMR-${crypto.randomUUID()}`,
      hospitalId: appointment.hospitalId,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      recordedAt:
        draft.recordedAt || new Date().toISOString(),
      chiefComplaint: draft.chiefComplaint.trim(),
      clinicalNotes: draft.clinicalNotes.trim(),
      diagnosis: draft.diagnosis.trim(),
      allergies: draft.allergies.trim(),
      treatmentPlan: draft.treatmentPlan.trim(),
    };

    let saveError = "";

    setRecords((previous) => {
      if (
        previous.some(
          (item) =>
            item.appointmentId === record.appointmentId &&
            item.id !== record.id
        )
      ) {
        saveError =
          "A medical record already exists for this appointment.";
        return previous;
      }

      if (draft.id) {
        const existing = previous.find(
          (item) => item.id === draft.id
        );

        if (!existing || existing.status === "Finalized") {
          saveError =
            "This record is unavailable or already finalized.";
          return previous;
        }

        return previous.map(
          (item) => item.id === record.id ? record : item
        );
      }

      if (previous.some((item) => item.id === record.id)) {
        saveError = "Duplicate record identifier.";
        return previous;
      }

      return [...previous, record];
    });

    if (saveError) {
      setError(saveError);
      return;
    }

    setDraft(null);
    setNotice(
      record.status === "Finalized"
        ? "Medical record finalized successfully."
        : "Medical record draft saved successfully."
    );
  }

  if (!session || !canRead) {
    return (
      <section className="rounded-xl border bg-white p-8">
        <h1 className="text-xl font-semibold">
          {session
            ? "Access restricted"
            : "Demo sign-in required"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select an authorized demonstration role.
        </p>
      </section>
    );
  }

  const metrics = [
    {
      label: "Total medical records",
      value: records.length,
      icon: ClipboardList,
    },
    {
      label: "Draft records",
      value: records.filter(
        (item) => item.status === "Draft"
      ).length,
      icon: FileText,
    },
    {
      label: "Finalized records",
      value: records.filter(
        (item) => item.status === "Finalized"
      ).length,
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700">
            Clinical services
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Electronic medical records
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage fictional consultation documentation.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={() => {
              setDraft(emptyRecord());
              setError("");
              setNotice("");
              setViewId("");
            }}
          >
            <Plus className="size-4" />
            Create medical record
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. Use fictional information.
        This interface does not provide clinical advice,
        secure medical storage or automated diagnosis.
        {!canManage && " Your role has read-only access."}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex justify-between gap-3">
              <p className="text-sm text-slate-600">
                {label}
              </p>
              <Icon className="size-5 text-teal-700" />
            </div>
            <p className="mt-3 text-2xl font-bold">
              {value}
            </p>
          </article>
        ))}
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      {draft && canManage && (
        <form
          onSubmit={saveRecord}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            {draft.id
              ? "Edit medical record"
              : "Create medical record"}
          </h2>

          <label className="block space-y-2 text-sm font-medium">
            <span>Consultation appointment</span>
            <Select
              required
              disabled={Boolean(draft.id)}
              value={draft.appointmentId}
              onChange={(event) =>
                selectAppointment(event.target.value)
              }
            >
              <option value="">
                Select eligible appointment
              </option>
              {eligibleAppointments.map((item) => (
                <option key={item.id} value={item.id}>
                  {patientName(item.patientId)} -{" "}
                  {doctorName(item.doctorId)} -{" "}
                  {item.date} {item.startTime}
                </option>
              ))}
            </Select>
            <span className="block text-xs text-slate-500">
              Only in-progress or completed consultations
              without another medical record are eligible.
            </span>
          </label>

          {draft.appointmentId && (
            <div className="grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">
                  Patient
                </p>
                <p className="font-medium">
                  {patientName(draft.patientId)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  Doctor
                </p>
                <p className="font-medium">
                  {doctorName(draft.doctorId)}
                </p>
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-3 font-semibold">
              Vital signs
            </h3>
            <p className="mb-3 text-xs text-slate-500">
              Optional fictional measurements.
              Blank fields remain unrecorded.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {vitalFields.map((field) => (
                <label
                  key={field.key}
                  className="space-y-2 text-sm font-medium"
                >
                  <span>{field.label}</span>
                  <Input
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={draft.vitals[field.key] ?? ""}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        vitals: {
                          ...draft.vitals,
                          [field.key]:
                            event.target.value === ""
                              ? null
                              : Number(event.target.value),
                        },
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {noteFields.map((field) => (
              <label
                key={field.key}
                className="space-y-2 text-sm font-medium"
              >
                <span>{field.label}</span>
                <Textarea
                  required={
                    field.key === "chiefComplaint"
                  }
                  maxLength={2000}
                  value={draft[field.key]}
                  placeholder="Enter fictional information"
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      [field.key]: event.target.value,
                    })
                  }
                />
              </label>
            ))}

            <label className="space-y-2 text-sm font-medium">
              <span>Follow-up date</span>
              <Input
                type="date"
                value={draft.followUpDate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    followUpDate: event.target.value,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Record status</span>
              <Select
                value={draft.status}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    status:
                      event.target.value === "Finalized"
                        ? "Finalized"
                        : "Draft",
                  })
                }
              >
                <option value="Draft">Draft</option>
                <option value="Finalized">Finalized</option>
              </Select>
              <span className="block text-xs text-slate-500">
                Finalized records cannot be edited in this demo.
              </span>
            </label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save medical record
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {viewed && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Medical record details
            </h2>
            <Button
              variant="outline"
              onClick={() => setViewId("")}
            >
              Close details
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <p>Patient: {patientName(viewed.patientId)}</p>
            <p>Doctor: {doctorName(viewed.doctorId)}</p>
            <p>Status: {viewed.status}</p>
            <p>
              Follow-up: {viewed.followUpDate || "Not recorded"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {vitalFields.map((field) => (
              <div
                key={field.key}
                className="rounded-lg bg-slate-50 p-3"
              >
                <p className="text-xs text-slate-500">
                  {field.label}
                </p>
                <p className="font-semibold">
                  {viewed.vitals[field.key] ?? "Not recorded"}
                </p>
              </div>
            ))}
          </div>

          {noteFields.map((field) => (
            <div key={field.key}>
              <h3 className="font-semibold">
                {field.label}
              </h3>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                {viewed[field.key] || "Not recorded"}
              </p>
            </div>
          ))}
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            Medical record directory
          </h2>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />
              <Input
                aria-label="Search medical records"
                className="pl-9"
                placeholder="Search medical records..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <Select
              aria-label="Filter record status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="Finalized">Finalized</option>
            </Select>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {records.length} records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Doctor",
                  "Recorded date",
                  "Chief complaint",
                  "Status",
                  "Actions",
                ].map((item) => (
                  <th key={item} scope="col" className="p-4">
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="p-4 font-medium">
                    {patientName(item.patientId)}
                  </td>
                  <td className="p-4">
                    {doctorName(item.doctorId)}
                  </td>
                  <td className="p-4">
                    {item.recordedAt.slice(0, 10)}
                  </td>
                  <td className="max-w-xs break-words p-4">
                    {item.chiefComplaint}
                  </td>
                  <td className="p-4">
                    <Badge>{item.status}</Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDraft(null);
                          setViewId(item.id);
                        }}
                      >
                        View
                      </Button>

                      {canManage &&
                        item.status === "Draft" && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setDraft({
                                ...item,
                                vitals: { ...item.vitals },
                              });
                              setViewId("");
                              setError("");
                              setNotice("");
                            }}
                          >
                            Edit
                          </Button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-slate-500"
                  >
                    No medical records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
