"use client";

import { useState, type FormEvent } from "react";
import {
  Users,
  UserCheck,
  UserMinus,
  Building2,
  Plus,
  Search,
  Pencil,
} from "lucide-react";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type {
  Patient,
  PatientGender,
  BloodGroup,
} from "@/types/clinical";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

const genders: PatientGender[] = [
  "Male",
  "Female",
  "Other",
  "Not specified",
];

const bloodGroups: BloodGroup[] = [
  "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-", "Unknown",
];

const emptyPatient: Patient = {
  id: "",
  hospitalId: "",
  name: "",
  dateOfBirth: "",
  gender: "Not specified",
  bloodGroup: "Unknown",
  phone: "",
  email: "",
  address: "",
  emergencyContact: "",
  registeredOn: "",
  status: "Active",
};

function localDate(): string {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function PatientManagement() {
  const [records, setRecords] = useClinicalData("patients");
  const [hospitals] = useAdministrationData("hospitals");
  const session = useDemoSession();

  const canManage =
    session?.role === "HOSPITAL_ADMIN" ||
    session?.role === "RECEPTIONIST";

  const canRead =
    canManage ||
    session?.role === "DOCTOR" ||
    session?.role === "NURSE";

  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [form, setForm] = useState<Patient | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeCount = records.filter(
    (patient) => patient.status === "Active"
  ).length;

  const hospitalCount = new Set(
    records.map((patient) => patient.hospitalId)
  ).size;

  const filtered = records.filter((patient) => {
    const hospital = hospitals.find(
      (item) => item.id === patient.hospitalId
    );

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      patient.name,
      patient.id,
      patient.email,
      patient.phone,
      hospital?.name ?? "",
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    return (
      matchesSearch &&
      (
        hospitalFilter === "all" ||
        patient.hospitalId === hospitalFilter
      ) &&
      (
        statusFilter === "all" ||
        patient.status === statusFilter
      )
    );
  });

  function openForm(patient?: Patient) {
    if (!canManage) return;

    setError("");
    setNotice("");
    setForm(patient ? { ...patient } : { ...emptyPatient });
  }

  function updateForm<K extends keyof Patient>(
    key: K,
    value: Patient[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function savePatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form || !canManage) return;

    setError("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    const hospital = hospitals.find(
      (item) => item.id === form.hospitalId
    );

    if (!hospital) {
      setError("Select a valid hospital.");
      return;
    }

    if (
      hospital.status !== "Active" &&
      !records.some(
        (item) =>
          item.id === form.id &&
          item.hospitalId === form.hospitalId
      )
    ) {
      setError("New registrations require an active hospital.");
      return;
    }

    if (name.length < 2) {
      setError("Enter a valid fictional patient name.");
      return;
    }

    const birthDate = new Date(
      `${form.dateOfBirth}T00:00:00Z`
    );

    if (
      !form.dateOfBirth ||
      !Number.isFinite(birthDate.getTime()) ||
      birthDate.toISOString().slice(0, 10) !== form.dateOfBirth ||
      form.dateOfBirth > localDate() ||
      form.dateOfBirth < "1900-01-01"
    ) {
      setError("Enter a valid date of birth.");
      return;
    }

    if (!form.phone.trim()) {
      setError("Enter a fictional contact number.");
      return;
    }

    if (
      !genders.includes(form.gender) ||
      !bloodGroups.includes(form.bloodGroup) ||
      !["Active", "Inactive"].includes(form.status)
    ) {
      setError("Invalid patient information.");
      return;
    }

    const editing = Boolean(form.id);

    const saved: Patient = {
      ...form,
      id: form.id || `PAT-${crypto.randomUUID()}`,
      name,
      email,
      phone: form.phone.trim(),
      address: form.address.trim(),
      emergencyContact: form.emergencyContact.trim(),
      registeredOn: form.registeredOn || localDate(),
    };

    setRecords((previous) =>
      editing
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(
      editing
        ? "Patient updated successfully."
        : "Patient registered successfully."
    );

    setForm(null);
  }

  if (!canRead) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold">
          Patient access restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in with an authorized demonstration role.
        </p>
      </section>
    );
  }

  const metrics = [
    {
      label: "Total patients",
      value: records.length,
      icon: Users,
    },
    {
      label: "Active patients",
      value: activeCount,
      icon: UserCheck,
    },
    {
      label: "Inactive patients",
      value: records.length - activeCount,
      icon: UserMinus,
    },
    {
      label: "Hospitals represented",
      value: hospitalCount,
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            Patient services
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Patient management
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage fictional patient profiles and registrations.
          </p>
        </div>

        {canManage && (
          <Button onClick={() => openForm()}>
            <Plus className="size-4" />
            Register patient
          </Button>
        )}
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Use fictional information only.
        Records are stored locally in this browser when storage
        is available. This is not a secure medical records system.
        {!canManage && " Your selected role has read-only access."}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                {metric.label}
              </p>

              <metric.icon className="size-5 text-teal-700" />
            </div>

            <p className="mt-4 text-3xl font-bold">
              {metric.value}
            </p>
          </article>
        ))}
      </section>

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      {canManage && form && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">
            {form.id ? "Edit patient" : "Register patient"}
          </h2>

          <form
            onSubmit={savePatient}
            className="mt-5 grid gap-4 md:grid-cols-2"
          >
            <label className="space-y-2 text-sm font-medium">
              Hospital
              <Select
                required
                value={form.hospitalId}
                onChange={(event) =>
                  updateForm("hospitalId", event.target.value)
                }
              >
                <option value="">Select hospital</option>

                {hospitals.map((hospital) => (
                  <option
                    key={hospital.id}
                    value={hospital.id}
                    disabled={
                      hospital.status !== "Active" &&
                      hospital.id !== form.hospitalId
                    }
                  >
                    {hospital.name}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              Patient name
              <Input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(event) =>
                  updateForm("name", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Date of birth
              <Input
                type="date"
                required
                min="1900-01-01"
                max={localDate()}
                value={form.dateOfBirth}
                onChange={(event) =>
                  updateForm("dateOfBirth", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Gender
              <Select
                value={form.gender}
                onChange={(event) =>
                  updateForm(
                    "gender",
                    event.target.value as PatientGender
                  )
                }
              >
                {genders.map((gender) => (
                  <option key={gender}>{gender}</option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              Blood group
              <Select
                value={form.bloodGroup}
                onChange={(event) =>
                  updateForm(
                    "bloodGroup",
                    event.target.value as BloodGroup
                  )
                }
              >
                {bloodGroups.map((group) => (
                  <option key={group}>{group}</option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              Phone
              <Input
                required
                type="tel"
                maxLength={30}
                value={form.phone}
                onChange={(event) =>
                  updateForm("phone", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Email (optional)
              <Input
                type="email"
                maxLength={120}
                value={form.email}
                onChange={(event) =>
                  updateForm("email", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Emergency contact (optional)
              <Input
                maxLength={100}
                value={form.emergencyContact}
                onChange={(event) =>
                  updateForm(
                    "emergencyContact",
                    event.target.value
                  )
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium md:col-span-2">
              Address (optional)
              <Textarea
                rows={3}
                maxLength={300}
                value={form.address}
                onChange={(event) =>
                  updateForm("address", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Status
              <Select
                value={form.status}
                onChange={(event) =>
                  updateForm(
                    "status",
                    event.target.value as Patient["status"]
                  )
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </Select>
            </label>

            {error && (
              <p
                role="alert"
                className="text-sm text-red-700 md:col-span-2"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <Button type="submit">
                Save patient
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  setForm(null);
                  setError("");
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-xl font-bold">
            Patient directory
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Showing {filtered.length} of {records.length} patients
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />

              <Input
                aria-label="Search patients"
                placeholder="Search patients..."
                className="pl-9"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <Select
              aria-label="Filter by hospital"
              value={hospitalFilter}
              onChange={(event) =>
                setHospitalFilter(event.target.value)
              }
            >
              <option value="all">All hospitals</option>

              {hospitals.map((hospital) => (
                <option
                  key={hospital.id}
                  value={hospital.id}
                >
                  {hospital.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Hospital",
                  "Date of birth",
                  "Gender",
                  "Blood group",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-5 py-4 font-semibold"
                  >
                    {heading}
                  </th>
                ))}

                {canManage && (
                  <th scope="col" className="px-5 py-4">
                    Action
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((patient) => (
                <tr
                  key={patient.id}
                  className="hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold">
                      {patient.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {patient.id}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    {hospitals.find(
                      (hospital) =>
                        hospital.id === patient.hospitalId
                    )?.name ?? "Unknown hospital"}
                  </td>

                  <td className="px-5 py-4">
                    {patient.dateOfBirth}
                  </td>

                  <td className="px-5 py-4">
                    {patient.gender}
                  </td>

                  <td className="px-5 py-4">
                    {patient.bloodGroup}
                  </td>

                  <td className="px-5 py-4">
                    <Badge
                      variant={
                        patient.status === "Active"
                          ? "success"
                          : "warning"
                      }
                    >
                      {patient.status}
                    </Badge>
                  </td>

                  {canManage && (
                    <td className="px-5 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openForm(patient)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="p-10 text-center text-sm text-slate-500">
              No patients match the selected filters.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
