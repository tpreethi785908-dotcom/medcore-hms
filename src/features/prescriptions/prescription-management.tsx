"use client";

import { useState, type FormEvent } from "react";
import {
  Pill,
  FileText,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  Printer,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type {
  Prescription,
  PrescriptionItem,
} from "@/types/consultation";

function emptyItem(): PrescriptionItem {
  return {
    id: crypto.randomUUID(),
    medicine: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  };
}

function emptyPrescription(): Prescription {
  return {
    id: "",
    medicalRecordId: "",
    hospitalId: "",
    patientId: "",
    doctorId: "",
    issuedAt: "",
    items: [emptyItem()],
    notes: "",
    status: "Draft",
  };
}

const itemFields = [
  { key: "medicine", label: "Medicine name" },
  { key: "dosage", label: "Dosage" },
  { key: "frequency", label: "Frequency" },
  { key: "duration", label: "Duration" },
  { key: "instructions", label: "Instructions" },
] as const;

export function PrescriptionManagement() {
  const session = useDemoSession();

  const [prescriptions, setPrescriptions] =
    useConsultationData("prescriptions");

  const [records] =
    useConsultationData("medicalRecords");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");
  const [hospitals] = useAdministrationData("hospitals");

  const [draft, setDraft] =
    useState<Prescription | null>(null);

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
    role === "PHARMACIST";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const doctorName = (id: string) =>
    doctors.find((item) => item.id === id)?.name ??
    "Unavailable doctor";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const visible = prescriptions.filter(
    (item) =>
      role !== "PHARMACIST" ||
      item.status === "Issued"
  );

  const eligibleRecords = records.filter(
    (item) =>
      item.status === "Finalized" &&
      !prescriptions.some(
        (prescription) =>
          prescription.medicalRecordId === item.id &&
          prescription.status !== "Cancelled" &&
          prescription.id !== draft?.id
      )
  );

  const filtered = visible.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      [
        item.id,
        patientName(item.patientId),
        doctorName(item.doctorId),
        ...item.items.map((entry) => entry.medicine),
      ].some((value) =>
        value.toLowerCase().includes(query)
      ) &&
      (
        statusFilter === "all" ||
        item.status === statusFilter
      )
    );
  });

  const viewed = visible.find(
    (item) => item.id === viewId
  );

  function selectRecord(id: string) {
    if (!draft || draft.id) return;

    const record = eligibleRecords.find(
      (item) => item.id === id
    );

    setDraft({
      ...draft,
      medicalRecordId: record?.id ?? "",
      hospitalId: record?.hospitalId ?? "",
      patientId: record?.patientId ?? "",
      doctorId: record?.doctorId ?? "",
    });
  }

  function updateItem(
    id: string,
    field: keyof Omit<PrescriptionItem, "id">,
    value: string
  ) {
    if (!draft || !canManage) return;

    setDraft({
      ...draft,
      items: draft.items.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      ),
    });
  }

  function savePrescription(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage || !draft) return;

    const record = records.find(
      (item) =>
        item.id === draft.medicalRecordId &&
        item.status === "Finalized"
    );

    if (!record) {
      setError("Select a finalized medical record.");
      return;
    }

    if (
      draft.status !== "Draft" &&
      draft.status !== "Issued"
    ) {
      setError("Invalid prescription status.");
      return;
    }

    if (
      draft.items.length < 1 ||
      draft.items.length > 20
    ) {
      setError("Include between 1 and 20 demonstration items.");
      return;
    }

    const items = draft.items.map((item) => ({
      ...item,
      medicine: item.medicine.trim(),
      dosage: item.dosage.trim(),
      frequency: item.frequency.trim(),
      duration: item.duration.trim(),
      instructions: item.instructions.trim(),
    }));

    if (
      items.some(
        (item) =>
          !item.medicine ||
          !item.dosage ||
          !item.frequency ||
          !item.duration
      )
    ) {
      setError("Complete all required medicine fields.");
      return;
    }

    const names = items.map(
      (item) => item.medicine.toLowerCase()
    );

    if (new Set(names).size !== names.length) {
      setError("Duplicate medicine names are not allowed in this demo.");
      return;
    }

    const prescription: Prescription = {
      ...draft,
      id: draft.id || `RX-${crypto.randomUUID()}`,
      hospitalId: record.hospitalId,
      patientId: record.patientId,
      doctorId: record.doctorId,
      issuedAt:
        draft.status === "Issued"
          ? new Date().toISOString()
          : "",
      items,
      notes: draft.notes.trim(),
    };

    let saveError = "";

    setPrescriptions((previous) => {
      if (
        previous.some(
          (item) =>
            item.medicalRecordId ===
              prescription.medicalRecordId &&
            item.status !== "Cancelled" &&
            item.id !== prescription.id
        )
      ) {
        saveError =
          "An active prescription already exists for this record.";
        return previous;
      }

      if (draft.id) {
        const existing = previous.find(
          (item) => item.id === draft.id
        );

        if (!existing || existing.status !== "Draft") {
          saveError =
            "Only draft prescriptions can be edited.";
          return previous;
        }

        return previous.map((item) =>
          item.id === prescription.id
            ? prescription
            : item
        );
      }

      if (
        previous.some(
          (item) => item.id === prescription.id
        )
      ) {
        saveError = "Duplicate prescription identifier.";
        return previous;
      }

      return [...previous, prescription];
    });

    if (saveError) {
      setError(saveError);
      return;
    }

    setDraft(null);
    setNotice(
      prescription.status === "Issued"
        ? "Demonstration prescription issued successfully."
        : "Prescription draft saved successfully."
    );
  }

  function cancelPrescription(item: Prescription) {
    if (
      !canManage ||
      item.status === "Cancelled"
    ) {
      return;
    }

    if (
      !window.confirm(
        "Cancel this demonstration prescription?"
      )
    ) {
      return;
    }

    setPrescriptions((previous) =>
      previous.map((entry) =>
        entry.id === item.id
          ? { ...entry, status: "Cancelled" }
          : entry
      )
    );

    setDraft(null);
    setViewId("");
    setNotice("Prescription cancelled.");
  }

  function printPrescription(item: Prescription) {
    if (
      !canRead ||
      item.status !== "Issued"
    ) {
      return;
    }

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=750"
    );

    if (!printWindow) {
      setNotice(
        "Allow pop-ups to open the printable preview."
      );
      return;
    }

    printWindow.opener = null;

    const doc = printWindow.document;

    doc.title = "MedCore HMS - Demo Prescription";

    const style = doc.createElement("style");

    style.textContent = `
      body {
        font-family: Arial, sans-serif;
        color: #0f172a;
        padding: 32px;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
      h1 { color: #0f766e; margin-bottom: 4px; }
      h2 { font-size: 18px; }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 24px 0;
        font-size: 12px;
      }
      th, td {
        border: 1px solid #cbd5e1;
        padding: 10px;
        text-align: left;
        vertical-align: top;
      }
      th { background: #f1f5f9; }
      .warning {
        border: 2px solid #b91c1c;
        color: #b91c1c;
        padding: 12px;
        font-weight: bold;
      }
      p { white-space: pre-wrap; }
      tr { break-inside: avoid; }
      @media print {
        body { padding: 0; }
      }
    `;

    doc.head.appendChild(style);

    function addText(
      tag: string,
      value: string,
      className = ""
    ) {
      const element = doc.createElement(tag);

      element.textContent = value;

      if (className) {
        element.className = className;
      }

      doc.body.appendChild(element);
    }

    addText("h1", "MedCore HMS");
    addText("h2", "Demonstration prescription");

    addText(
      "p",
      "DEMO ONLY - NOT VALID FOR MEDICAL USE OR DISPENSING",
      "warning"
    );

    addText(
      "p",
      `Hospital: ${hospitalName(item.hospitalId)}`
    );

    addText(
      "p",
      `Patient: ${patientName(item.patientId)}`
    );

    addText(
      "p",
      `Doctor: ${doctorName(item.doctorId)}`
    );

    addText(
      "p",
      `Reference: ${item.id}`
    );

    addText(
      "p",
      `Issued: ${new Date(item.issuedAt).toLocaleString()}`
    );

    const table = doc.createElement("table");
    const head = table.createTHead();
    const header = head.insertRow();

    for (const label of [
      "Medicine",
      "Dosage",
      "Frequency",
      "Duration",
      "Instructions",
    ]) {
      const cell = doc.createElement("th");
      cell.textContent = label;
      header.appendChild(cell);
    }

    const body = table.createTBody();

    for (const medicine of item.items) {
      const row = body.insertRow();

      for (const value of [
        medicine.medicine,
        medicine.dosage,
        medicine.frequency,
        medicine.duration,
        medicine.instructions || "-",
      ]) {
        row.insertCell().textContent = value;
      }
    }

    doc.body.appendChild(table);

    addText("h2", "Additional notes");

    addText(
      "p",
      item.notes || "No additional notes recorded."
    );

    addText(
      "p",
      "Fictional demonstration. No clinical authorization or digital signature."
    );

    printWindow.focus();
    printWindow.print();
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
      label: "Total prescriptions",
      value: visible.length,
      icon: Pill,
    },
    {
      label: "Draft prescriptions",
      value: visible.filter(
        (item) => item.status === "Draft"
      ).length,
      icon: FileText,
    },
    {
      label: "Issued prescriptions",
      value: visible.filter(
        (item) => item.status === "Issued"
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
            Prescription management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage fictional prescription documentation.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={() => {
              setDraft(emptyPrescription());
              setViewId("");
              setError("");
              setNotice("");
            }}
          >
            <Plus className="size-4" />
            Create prescription
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Demonstration only. Do not enter real prescriptions.
        This module does not recommend medicines,
        validate clinical dosages or authorize dispensing.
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
          className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800"
        >
          {notice}
        </p>
      )}

      {draft && canManage && (
        <form
          onSubmit={savePrescription}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            {draft.id
              ? "Edit prescription"
              : "Create prescription"}
          </h2>

          <label className="block space-y-2 text-sm font-medium">
            <span>Finalized medical record</span>
            <Select
              required
              disabled={Boolean(draft.id)}
              value={draft.medicalRecordId}
              onChange={(event) =>
                selectRecord(event.target.value)
              }
            >
              <option value="">
                Select finalized medical record
              </option>
              {eligibleRecords.map((item) => (
                <option key={item.id} value={item.id}>
                  {patientName(item.patientId)} -{" "}
                  {doctorName(item.doctorId)} -{" "}
                  {item.recordedAt.slice(0, 10)}
                </option>
              ))}
            </Select>
          </label>

          {draft.medicalRecordId && (
            <div className="grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
              <p>
                Patient: {patientName(draft.patientId)}
              </p>
              <p>
                Doctor: {doctorName(draft.doctorId)}
              </p>
              <p className="sm:col-span-2">
                Recorded allergies:{" "}
                {records.find(
                  (item) =>
                    item.id === draft.medicalRecordId
                )?.allergies || "Not recorded"}
              </p>
            </div>
          )}

          <div className="space-y-4">
            {draft.items.map((item, index) => (
              <section
                key={item.id}
                className="space-y-4 rounded-lg border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    Medicine item {index + 1}
                  </h3>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={draft.items.length === 1}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        items: draft.items.filter(
                          (entry) => entry.id !== item.id
                        ),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                    Remove
                  </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {itemFields.map((field) => (
                    <label
                      key={field.key}
                      className="space-y-2 text-sm font-medium"
                    >
                      <span>{field.label}</span>
                      <Input
                        required={
                          field.key !== "instructions"
                        }
                        maxLength={200}
                        value={item[field.key]}
                        placeholder="Fictional demo value"
                        onChange={(event) =>
                          updateItem(
                            item.id,
                            field.key,
                            event.target.value
                          )
                        }
                      />
                    </label>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <Button
            variant="outline"
            disabled={draft.items.length >= 20}
            onClick={() =>
              setDraft({
                ...draft,
                items: [...draft.items, emptyItem()],
              })
            }
          >
            <Plus className="size-4" />
            Add medicine
          </Button>

          <label className="block space-y-2 text-sm font-medium">
            <span>Additional notes</span>
            <Textarea
              maxLength={2000}
              value={draft.notes}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  notes: event.target.value,
                })
              }
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Prescription status</span>
            <Select
              value={draft.status}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  status:
                    event.target.value === "Issued"
                      ? "Issued"
                      : "Draft",
                })
              }
            >
              <option value="Draft">Draft</option>
              <option value="Issued">Issued</option>
            </Select>

            <span className="block text-xs text-slate-500">
              Issued prescriptions cannot be edited.
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save prescription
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
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Prescription preview
            </h2>

            <div className="flex flex-wrap gap-2">
              {viewed.status === "Issued" && (
                <Button
                  onClick={() =>
                    printPrescription(viewed)
                  }
                >
                  <Printer className="size-4" />
                  Print / Save as PDF
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => setViewId("")}
              >
                Close
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
            DEMO ONLY - NOT VALID FOR MEDICAL USE
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <p>Patient: {patientName(viewed.patientId)}</p>
            <p>Doctor: {doctorName(viewed.doctorId)}</p>
            <p>Hospital: {hospitalName(viewed.hospitalId)}</p>
            <p>Status: {viewed.status}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {itemFields.map((field) => (
                    <th
                      key={field.key}
                      scope="col"
                      className="p-3"
                    >
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {viewed.items.map((item) => (
                  <tr key={item.id}>
                    {itemFields.map((field) => (
                      <td
                        key={field.key}
                        className="max-w-xs break-words p-3"
                      >
                        {item[field.key] || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-semibold">
              Additional notes
            </h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
              {viewed.notes || "Not recorded"}
            </p>
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            Prescription directory
          </h2>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />
              <Input
                aria-label="Search prescriptions"
                className="pl-9"
                placeholder="Search prescriptions..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <Select
              aria-label="Filter prescription status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>
              {role !== "PHARMACIST" && (
                <option value="Draft">Draft</option>
              )}
              <option value="Issued">Issued</option>
              {role !== "PHARMACIST" && (
                <option value="Cancelled">Cancelled</option>
              )}
            </Select>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {visible.length} prescriptions
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Doctor",
                  "Medicine items",
                  "Issued date",
                  "Status",
                  "Actions",
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="p-4"
                  >
                    {label}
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
                    {item.items.length}
                  </td>
                  <td className="p-4">
                    {item.issuedAt
                      ? item.issuedAt.slice(0, 10)
                      : "Not issued"}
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
                                items: item.items.map(
                                  (entry) => ({ ...entry })
                                ),
                              });
                              setViewId("");
                              setError("");
                              setNotice("");
                            }}
                          >
                            Edit
                          </Button>
                        )}

                      {canManage &&
                        item.status !== "Cancelled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              cancelPrescription(item)
                            }
                          >
                            Cancel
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
                    No prescriptions found.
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
