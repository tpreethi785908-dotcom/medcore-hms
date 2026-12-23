"use client";

import { useState, type FormEvent } from "react";
import { Layers, Plus, Search, Pencil, Building2 } from "lucide-react";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useDemoSession } from "@/hooks/use-demo-session";
import { getAdministrationAccess } from "@/constants/administration-access";
import type { Department } from "@/types/administration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const emptyDepartment: Department = {
  id: "",
  hospitalId: "",
  name: "",
  specialty: "",
  head: "",
  status: "Active",
};

export function DepartmentManagement() {
  const session = useDemoSession();

  const canManage =
    session !== null &&
    getAdministrationAccess(
      session.role,
      "/departments"
    ) === "manage";

  const [records, setRecords] = useAdministrationData("departments");
  const [hospitals] = useAdministrationData("hospitals");
  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState<Department | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const active = records.filter(
    (item) => item.status === "Active"
  ).length;

  const filtered = records.filter((item) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      item.name,
      item.specialty,
      item.head,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesSearch &&
      (hospitalFilter === "All" || item.hospitalId === hospitalFilter) &&
      (statusFilter === "All" || item.status === statusFilter);
  });

  function openForm(department?: Department) {
    if (!canManage) return;
    setError("");
    setNotice("");
    setForm(department
      ? { ...department }
      : { ...emptyDepartment }
    );
  }

  function updateForm<K extends keyof Department>(
    key: K,
    value: Department[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveDepartment(event: FormEvent<HTMLFormElement>) {
    if (!canManage) { event.preventDefault(); return; }
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();
    const specialty = form.specialty.trim();
    const head = form.head.trim();

    if (
      !hospitals.some((item) => item.id === form.hospitalId) ||
      name.length < 3 ||
      specialty.length < 2 ||
      head.length < 2
    ) {
      setError("Complete all required department details.");
      return;
    }

    if (records.some(
      (item) =>
        item.id !== form.id &&
        item.hospitalId === form.hospitalId &&
        item.name.toLowerCase() === name.toLowerCase()
    )) {
      setError("This department already exists in the selected hospital.");
      return;
    }

    const saved: Department = {
      ...form,
      id: form.id || `DEP-${crypto.randomUUID()}`,
      name,
      specialty,
      head,
    };

    setRecords((previous) =>
      form.id
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(form.id
      ? "Department updated successfully."
      : "Department added successfully."
    );

    setForm(null);
    setError("");
  }

  const metrics = [
    { label: "Total departments", value: records.length },
    { label: "Active departments", value: active },
    { label: "Inactive departments", value: records.length - active },
    {
      label: "Represented hospitals",
      value: new Set(records.map((item) => item.hospitalId)).size,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            Hospital administration
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Department management
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Organize clinical departments and their leadership.
          </p>
        </div>

        {canManage && (<Button onClick={() => openForm()}>
          <Plus className="mr-2 size-4" />
          Add department
        </Button>)}
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Demo changes are saved in this browser when storage is available.
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <Layers className="mb-4 size-5 text-teal-700" />
            <p className="text-sm text-slate-600">{metric.label}</p>
            <p className="mt-1 text-3xl font-bold">{metric.value}</p>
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
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold">
            {form.id ? "Edit department" : "Register department"}
          </h2>

          <form onSubmit={saveDepartment} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                Hospital
                <Select
                  required
                  value={form.hospitalId}
                  onChange={(e) => updateForm("hospitalId", e.target.value)}
                >
                  <option value="">Select hospital</option>
                  {hospitals.map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="space-y-2 text-sm font-medium">
                Department name
                <Input
                  required
                  minLength={3}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Specialty
                <Input
                  required
                  maxLength={100}
                  value={form.specialty}
                  onChange={(e) => updateForm("specialty", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Department head
                <Input
                  required
                  maxLength={100}
                  value={form.head}
                  onChange={(e) => updateForm("head", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Operational status
                <Select
                  value={form.status}
                  onChange={(e) => updateForm(
                    "status",
                    e.target.value === "Inactive" ? "Inactive" : "Active"
                  )}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </Select>
              </label>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <Button type="submit">Save department</Button>
              <Button
                variant="outline"
                onClick={() => setForm(null)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-xl font-semibold">Department directory</h2>
            <p className="text-sm text-slate-500">
              {filtered.length} of {records.length} departments
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                aria-label="Search departments"
                className="pl-10"
                placeholder="Search departments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              aria-label="Filter by hospital"
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
            >
              <option value="All">All hospitals</option>
              {hospitals.map((hospital) => (
                <option key={hospital.id} value={hospital.id}>
                  {hospital.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter department status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Department",
                  "Hospital",
                  "Specialty",
                  "Department head",
                  "Status",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-5 py-4 font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((department) => (
                <tr key={department.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold">
                    {department.name}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 shrink-0 text-teal-700" />
                      {hospitals.find(
                        (hospital) => hospital.id === department.hospitalId
                      )?.name ?? "Unknown hospital"}
                    </div>
                  </td>

                  <td className="px-5 py-4">{department.specialty}</td>
                  <td className="px-5 py-4">{department.head}</td>

                  <td className="px-5 py-4">
                    <Badge variant={
                      department.status === "Active" ? "success" : "default"
                    }>
                      {department.status}
                    </Badge>
                  </td>

                  <td className="px-5 py-4">
                    {canManage && (<Button
                      variant="outline"
                      size="sm"
                      onClick={() => openForm(department)}
                    >
                      <Pencil className="mr-2 size-3" />
                      Edit
                    </Button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="p-10 text-center text-sm text-slate-500">
              No departments match the selected filters.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
