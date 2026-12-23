"use client";

import { useState, type FormEvent } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  X,
  CheckCircle2,
} from "lucide-react";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { BranchManagement } from "./branch-management";
import type { Hospital } from "@/types/administration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const emptyHospital: Hospital = {
  id: "",
  name: "",
  code: "",
  city: "",
  email: "",
  phone: "",
  status: "Active",
};

export function HospitalManagement() {
  const [records, setRecords] = useAdministrationData("hospitals");
  const [branches] = useAdministrationData("branches");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState<Hospital | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const active = records.filter(
    (item) => item.status === "Active"
  ).length;

  const filtered = records.filter((item) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      item.name,
      item.code,
      item.city,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesSearch &&
      (filter === "All" || item.status === filter);
  });

  function openForm(hospital?: Hospital) {
    setError("");
    setNotice("");
    setForm(hospital ? { ...hospital } : { ...emptyHospital });
  }

  function updateForm<K extends keyof Hospital>(
    key: K,
    value: Hospital[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveHospital(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const city = form.city.trim();

    if (name.length < 3 || code.length < 2 || !city) {
      setError("Enter a valid hospital name, code and city.");
      return;
    }

    if (records.some(
      (item) => item.code.toUpperCase() === code &&
        item.id !== form.id
    )) {
      setError("This hospital code already exists.");
      return;
    }

    const saved: Hospital = {
      ...form,
      id: form.id || `HSP-${crypto.randomUUID()}`,
      name,
      code,
      city,
      email: form.email.trim(),
      phone: form.phone.trim(),
    };

    setRecords((previous) =>
      form.id
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(form.id
      ? "Hospital updated successfully."
      : "Hospital added successfully."
    );

    setForm(null);
    setError("");
  }

  const metrics = [
    { label: "Total hospitals", value: records.length },
    { label: "Active hospitals", value: active },
    { label: "Inactive hospitals", value: records.length - active },
    { label: "Registered branches", value: branches.length },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            Hospital administration
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Hospital management
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage hospital organizations and their operational status.
          </p>
        </div>

        <Button onClick={() => openForm()}>
          <Plus className="mr-2 size-4" />
          Add hospital
        </Button>
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Use fictional information only.
        Demo changes are saved in this browser when storage is available.
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <Building2 className="mb-4 size-5 text-teal-700" />
            <p className="text-sm text-slate-600">{metric.label}</p>
            <p className="mt-1 text-3xl font-bold">{metric.value}</p>
          </article>
        ))}
      </section>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          {notice}
        </div>
      )}

      {form && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {form.id ? "Edit hospital" : "Register hospital"}
            </h2>
            <button
              type="button"
              aria-label="Close hospital form"
              onClick={() => setForm(null)}
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X className="size-5" />
            </button>
          </div>

          <form onSubmit={saveHospital} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                Hospital name
                <Input
                  required
                  minLength={3}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Hospital code
                <Input
                  required
                  minLength={2}
                  maxLength={12}
                  value={form.code}
                  onChange={(e) => updateForm("code", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                City
                <Input
                  required
                  maxLength={80}
                  value={form.city}
                  onChange={(e) => updateForm("city", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Demo email
                <Input
                  type="email"
                  maxLength={120}
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Demo contact
                <Input
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Operational status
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
              <Button type="submit">Save hospital</Button>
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
            <h2 className="text-xl font-semibold">Hospital directory</h2>
            <p className="text-sm text-slate-500">
              {filtered.length} of {records.length} hospitals
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                aria-label="Search hospitals"
                className="pl-10"
                placeholder="Search hospital, code or city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="sm:w-48">
              <Select
                aria-label="Filter hospital status"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {["Hospital", "Code", "City", "Branches", "Status", "Action"].map(
                  (heading) => (
                    <th key={heading} scope="col" className="px-5 py-4 font-semibold">
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((hospital) => (
                <tr key={hospital.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{hospital.name}</p>
                    <p className="text-xs text-slate-500">{hospital.email}</p>
                  </td>
                  <td className="px-5 py-4">{hospital.code}</td>
                  <td className="px-5 py-4">{hospital.city}</td>
                  <td className="px-5 py-4">
                    {branches.filter(
                      (branch) => branch.hospitalId === hospital.id
                    ).length}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={hospital.status === "Active" ? "success" : "default"}>
                      {hospital.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openForm(hospital)}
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
              No hospitals match your search.
            </p>
          )}
        </div>
      </section>

      <BranchManagement />
    </div>
  );
}
