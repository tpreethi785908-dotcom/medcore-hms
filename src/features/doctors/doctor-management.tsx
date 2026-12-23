"use client";

import { useState, type FormEvent } from "react";
import {
  Stethoscope,
  UserCheck,
  UserMinus,
  Layers,
  Plus,
  Search,
  Pencil,
} from "lucide-react";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type { Doctor } from "@/types/clinical";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const emptyDoctor: Doctor = {
  id: "",
  hospitalId: "",
  departmentId: "",
  name: "",
  specialization: "",
  qualification: "",
  experienceYears: 0,
  email: "",
  phone: "",
  consultationFee: 0,
  status: "Active",
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function DoctorManagement() {
  const [records, setRecords] = useClinicalData("doctors");
  const [hospitals] = useAdministrationData("hospitals");
  const [departments] = useAdministrationData("departments");

  const session = useDemoSession();

  const canManage = session?.role === "HOSPITAL_ADMIN";

  const canRead =
    canManage ||
    session?.role === "RECEPTIONIST";

  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [form, setForm] = useState<Doctor | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeCount = records.filter(
    (doctor) => doctor.status === "Active"
  ).length;

  const departmentCount = new Set(
    records.map((doctor) => doctor.departmentId)
  ).size;

  const filtered = records.filter((doctor) => {
    const hospital = hospitals.find(
      (item) => item.id === doctor.hospitalId
    );

    const department = departments.find(
      (item) => item.id === doctor.departmentId
    );

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      doctor.name,
      doctor.id,
      doctor.specialization,
      doctor.qualification,
      doctor.email,
      hospital?.name ?? "",
      department?.name ?? "",
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    return (
      matchesSearch &&
      (
        hospitalFilter === "all" ||
        doctor.hospitalId === hospitalFilter
      ) &&
      (
        statusFilter === "all" ||
        doctor.status === statusFilter
      )
    );
  });

  function openForm(doctor?: Doctor) {
    if (!canManage) return;

    setError("");
    setNotice("");
    setForm(doctor ? { ...doctor } : { ...emptyDoctor });
  }

  function updateForm<K extends keyof Doctor>(
    key: K,
    value: Doctor[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form || !canManage) return;

    setError("");

    const hospital = hospitals.find(
      (item) => item.id === form.hospitalId
    );

    const department = departments.find(
      (item) =>
        item.id === form.departmentId &&
        item.hospitalId === form.hospitalId
    );

    if (!hospital || !department) {
      setError("Select a valid hospital and department.");
      return;
    }

    const existing = records.find(
      (item) => item.id === form.id
    );

    const unchangedAssignment =
      existing?.hospitalId === form.hospitalId &&
      existing?.departmentId === form.departmentId;

    if (
      (
        hospital.status !== "Active" ||
        department.status !== "Active"
      ) &&
      (!unchangedAssignment || form.status === "Active")
    ) {
      setError("Select an active hospital and department.");
      return;
    }

    if (
      form.name.trim().length < 2 ||
      form.specialization.trim().length < 2 ||
      form.qualification.trim().length < 2
    ) {
      setError("Enter the doctor's name, specialization and qualification.");
      return;
    }

    if (
      !Number.isInteger(form.experienceYears) ||
      form.experienceYears < 0 ||
      form.experienceYears > 70
    ) {
      setError("Experience must be between 0 and 70 years.");
      return;
    }

    if (
      !Number.isFinite(form.consultationFee) ||
      form.consultationFee < 0 ||
      form.consultationFee > 100000
    ) {
      setError("Enter a valid consultation fee.");
      return;
    }

    if (!["Active", "Inactive"].includes(form.status)) {
      setError("Select a valid status.");
      return;
    }

    const email = form.email.trim().toLowerCase();

    if (!email || !form.phone.trim()) {
      setError("Enter fictional contact details.");
      return;
    }

    if (
      records.some(
        (item) =>
          item.id !== form.id &&
          item.email.toLowerCase() === email
      )
    ) {
      setError("A doctor with this email already exists.");
      return;
    }

    const editing = Boolean(form.id);

    const saved: Doctor = {
      ...form,
      id: form.id || `DOC-${crypto.randomUUID()}`,
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      qualification: form.qualification.trim(),
      email,
      phone: form.phone.trim(),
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
        ? "Doctor updated successfully."
        : "Doctor registered successfully."
    );

    setForm(null);
  }

  if (!canRead) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold">
          Doctor management access restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in with an authorized demonstration role.
        </p>
      </section>
    );
  }

  const metrics = [
    {
      label: "Total doctors",
      value: records.length,
      icon: Stethoscope,
    },
    {
      label: "Active doctors",
      value: activeCount,
      icon: UserCheck,
    },
    {
      label: "Inactive doctors",
      value: records.length - activeCount,
      icon: UserMinus,
    },
    {
      label: "Departments represented",
      value: departmentCount,
      icon: Layers,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            Clinical professionals
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Doctor management
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage fictional doctor profiles and department assignments.
          </p>
        </div>

        {canManage && (
          <Button onClick={() => openForm()}>
            <Plus className="size-4" />
            Add doctor
          </Button>
        )}
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Doctor identities, qualifications
        and consultation fees are fictional. Records are stored
        locally in this browser when storage is available.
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
            {form.id ? "Edit doctor" : "Register doctor"}
          </h2>

          <form
            onSubmit={saveDoctor}
            className="mt-5 grid gap-4 md:grid-cols-2"
          >
            <label className="space-y-2 text-sm font-medium">
              Hospital
              <Select
                required
                value={form.hospitalId}
                onChange={(event) =>
                  setForm((previous) =>
                    previous
                      ? {
                          ...previous,
                          hospitalId: event.target.value,
                          departmentId: "",
                        }
                      : previous
                  )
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
              Department
              <Select
                required
                disabled={!form.hospitalId}
                value={form.departmentId}
                onChange={(event) =>
                  updateForm("departmentId", event.target.value)
                }
              >
                <option value="">Select department</option>

                {departments
                  .filter(
                    (department) =>
                      department.hospitalId === form.hospitalId
                  )
                  .map((department) => (
                    <option
                      key={department.id}
                      value={department.id}
                      disabled={
                        department.status !== "Active" &&
                        department.id !== form.departmentId
                      }
                    >
                      {department.name}
                    </option>
                  ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              Doctor name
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
              Specialization
              <Input
                required
                maxLength={100}
                value={form.specialization}
                onChange={(event) =>
                  updateForm("specialization", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Qualification
              <Input
                required
                maxLength={120}
                value={form.qualification}
                onChange={(event) =>
                  updateForm("qualification", event.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Experience (years)
              <Input
                required
                type="number"
                min={0}
                max={70}
                step={1}
                value={form.experienceYears}
                onChange={(event) =>
                  updateForm(
                    "experienceYears",
                    event.target.valueAsNumber
                  )
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Email
              <Input
                required
                type="email"
                maxLength={120}
                value={form.email}
                onChange={(event) =>
                  updateForm("email", event.target.value)
                }
              />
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
              Consultation fee (INR)
              <Input
                required
                type="number"
                min={0}
                max={100000}
                step="0.01"
                value={form.consultationFee}
                onChange={(event) =>
                  updateForm(
                    "consultationFee",
                    event.target.valueAsNumber
                  )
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
                    event.target.value as Doctor["status"]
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
                Save doctor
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold">
          Doctor directory
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Showing {filtered.length} of {records.length} doctors
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-slate-400" />

            <Input
              aria-label="Search doctors"
              placeholder="Search doctors..."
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
              <option key={hospital.id} value={hospital.id}>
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

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((doctor) => (
            <article
              key={doctor.id}
              className="min-w-0 rounded-2xl border border-slate-200 p-5"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-teal-50 p-3">
                  <Stethoscope className="size-6 text-teal-700" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-bold">
                    {doctor.name}
                  </h3>

                  <p className="mt-1 text-sm text-teal-700">
                    {doctor.specialization}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {doctor.qualification}
                  </p>
                </div>

                <Badge
                  variant={
                    doctor.status === "Active"
                      ? "success"
                      : "warning"
                  }
                >
                  {doctor.status}
                </Badge>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div>
                  <dt className="text-slate-500">Hospital</dt>
                  <dd className="font-medium">
                    {hospitals.find(
                      (item) => item.id === doctor.hospitalId
                    )?.name ?? "Unknown hospital"}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Department</dt>
                  <dd className="font-medium">
                    {departments.find(
                      (item) => item.id === doctor.departmentId
                    )?.name ?? "Unknown department"}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                  <div>
                    <dt className="text-xs text-slate-500">
                      Experience
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {doctor.experienceYears} years
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-slate-500">
                      Consultation
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {currency.format(doctor.consultationFee)}
                    </dd>
                  </div>
                </div>

                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="break-all">{doctor.email}</dd>
                </div>

                <div>
                  <dt className="text-slate-500">Phone</dt>
                  <dd>{doctor.phone}</dd>
                </div>
              </dl>

              {canManage && (
                <Button
                  variant="outline"
                  className="mt-5 w-full"
                  onClick={() => openForm(doctor)}
                >
                  <Pencil className="size-4" />
                  Edit doctor
                </Button>
              )}
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No doctors match the selected filters.
          </p>
        )}
      </section>
    </div>
  );
}
