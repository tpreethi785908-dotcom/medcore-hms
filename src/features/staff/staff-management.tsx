"use client";

import { useState, type FormEvent } from "react";
import { Users, Plus, Search, Pencil } from "lucide-react";
import { useAdministrationData } from "@/hooks/use-administration-data";
import type { StaffMember } from "@/types/administration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const staffRoles = [
  "Hospital Admin",
  "Doctor",
  "Nurse",
  "Receptionist",
  "Lab Technician",
  "Pharmacist",
  "Accountant",
];

const emptyStaff: StaffMember = {
  id: "",
  hospitalId: "",
  name: "",
  departmentId: "",
  role: "",
  email: "",
  status: "Active",
};

export function StaffManagement() {
  const [records, setRecords] = useAdministrationData("staffMembers");
  const [hospitals] = useAdministrationData("hospitals");
  const [departments] = useAdministrationData("departments");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState<StaffMember | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const active = records.filter(
    (item) => item.status === "Active"
  ).length;

  const filtered = records.filter((item) => {
    const query = search.trim().toLowerCase();

    const departmentName = departments.find(
      (department) => department.id === item.departmentId
    )?.name ?? "";

    const hospitalName = hospitals.find(
      (hospital) => hospital.id === item.hospitalId
    )?.name ?? "";

    const matchesSearch = [
      item.name,
      item.email,
      item.role,
      departmentName,
      hospitalName,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesSearch &&
      (roleFilter === "All" || item.role === roleFilter) &&
      (statusFilter === "All" || item.status === statusFilter);
  });

  function openForm(member?: StaffMember) {
    setError("");
    setNotice("");
    setForm(member ? { ...member } : { ...emptyStaff });
  }

  function updateForm<K extends keyof StaffMember>(
    key: K,
    value: StaffMember[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    const validHospital = hospitals.some(
      (item) => item.id === form.hospitalId
    );

    const validDepartment = departments.some(
      (item) =>
        item.id === form.departmentId &&
        item.hospitalId === form.hospitalId
    );

    if (
      name.length < 2 ||
      !email ||
      !validHospital ||
      !validDepartment ||
      !staffRoles.includes(form.role)
    ) {
      setError("Complete all required staff details.");
      return;
    }

    if (records.some(
      (item) =>
        item.id !== form.id &&
        item.email.toLowerCase() === email
    )) {
      setError("This staff email already exists.");
      return;
    }

    const saved: StaffMember = {
      ...form,
      id: form.id || `STF-${crypto.randomUUID()}`,
      name,
      email,
    };

    setRecords((previous) =>
      form.id
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(form.id
      ? "Staff member updated successfully."
      : "Staff member registered successfully."
    );

    setForm(null);
    setError("");
  }

  const metrics = [
    { label: "Total staff", value: records.length },
    { label: "Active staff", value: active },
    { label: "Inactive staff", value: records.length - active },
    {
      label: "Assigned departments",
      value: new Set(records.map((item) => item.departmentId)).size,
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
            Staff administration
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage staff profiles, departments and role assignments.
          </p>
        </div>

        <Button onClick={() => openForm()}>
          <Plus className="mr-2 size-4" />
          Add staff member
        </Button>
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Use fictional staff details only.
        Role assignments do not create real user accounts.
        Demo changes are saved in this browser when storage is available.
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <Users className="mb-4 size-5 text-teal-700" />

            <p className="text-sm text-slate-600">
              {metric.label}
            </p>

            <p className="mt-1 text-3xl font-bold">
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

      {form && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold">
            {form.id ? "Edit staff member" : "Register staff member"}
          </h2>

          <form onSubmit={saveStaff} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">

              <label className="space-y-2 text-sm font-medium">
                Staff name
                <Input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Demo email
                <Input
                  required
                  type="email"
                  maxLength={120}
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Hospital
                <Select
                  required
                  value={form.hospitalId}
                  onChange={(e) => {
                    const hospitalId = e.target.value;

                    setForm((previous) =>
                      previous
                        ? {
                            ...previous,
                            hospitalId,
                            departmentId: "",
                          }
                        : previous
                    );
                  }}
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
                Department
                <Select
                  required
                  disabled={!form.hospitalId}
                  value={form.departmentId}
                  onChange={(e) =>
                    updateForm("departmentId", e.target.value)
                  }
                >
                  <option value="">Select department</option>

                  {departments
                    .filter(
                      (item) => item.hospitalId === form.hospitalId
                    )
                    .map((department) => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    ))}
                </Select>
              </label>

              <label className="space-y-2 text-sm font-medium">
                Staff role
                <Select
                  required
                  value={form.role}
                  onChange={(e) => updateForm("role", e.target.value)}
                >
                  <option value="">Select role</option>

                  {staffRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="space-y-2 text-sm font-medium">
                Employment status
                <Select
                  value={form.status}
                  onChange={(e) =>
                    updateForm(
                      "status",
                      e.target.value === "Inactive"
                        ? "Inactive"
                        : "Active"
                    )
                  }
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
              <Button type="submit">Save staff member</Button>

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
            <h2 className="text-xl font-semibold">
              Staff directory
            </h2>

            <p className="text-sm text-slate-500">
              {filtered.length} of {records.length} staff members
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                aria-label="Search staff"
                className="pl-10"
                placeholder="Search staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              aria-label="Filter staff role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All roles</option>

              {staffRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter staff status"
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
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Staff member",
                  "Hospital",
                  "Department",
                  "Role",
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
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{member.name}</p>

                    <p className="text-xs text-slate-500">
                      {member.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    {hospitals.find(
                      (item) => item.id === member.hospitalId
                    )?.name ?? "Unknown hospital"}
                  </td>

                  <td className="px-5 py-4">
                    {departments.find(
                      (item) => item.id === member.departmentId
                    )?.name ?? "Unknown department"}
                  </td>

                  <td className="px-5 py-4">{member.role}</td>

                  <td className="px-5 py-4">
                    <Badge variant={
                      member.status === "Active"
                        ? "success"
                        : "default"
                    }>
                      {member.status}
                    </Badge>
                  </td>

                  <td className="px-5 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openForm(member)}
                    >
                      <Pencil className="mr-2 size-3" />
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="p-10 text-center text-sm text-slate-500">
              No staff members match the selected filters.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
