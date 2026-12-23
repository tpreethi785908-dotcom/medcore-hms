"use client";

import { useState, type FormEvent } from "react";
import { Building2, MapPin, Plus, Pencil, Search } from "lucide-react";
import type { Branch } from "@/types/administration";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const emptyBranch: Branch = {
  id: "",
  hospitalId: "",
  name: "",
  location: "",
  status: "Active",
};

export function BranchManagement() {
  const [branches, setBranches] = useAdministrationData("branches");
  const [hospitals] = useAdministrationData("hospitals");

  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState<Branch | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filtered = branches.filter((branch) => {
    const query = search.trim().toLowerCase();

    const hospitalName = hospitals.find(
      (hospital) => hospital.id === branch.hospitalId
    )?.name ?? "";

    return [
      branch.name,
      branch.location,
      hospitalName,
    ].some((value) => value.toLowerCase().includes(query)) &&
      (hospitalFilter === "All" ||
        branch.hospitalId === hospitalFilter) &&
      (statusFilter === "All" ||
        branch.status === statusFilter);
  });

  function openForm(branch?: Branch) {
    setError("");
    setNotice("");
    setForm(branch ? { ...branch } : { ...emptyBranch });
  }

  function updateForm<K extends keyof Branch>(
    key: K,
    value: Branch[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();
    const location = form.location.trim();

    if (
      name.length < 3 ||
      location.length < 2 ||
      !hospitals.some((hospital) =>
        hospital.id === form.hospitalId
      )
    ) {
      setError("Complete all required branch details.");
      return;
    }

    if (branches.some(
      (branch) =>
        branch.id !== form.id &&
        branch.hospitalId === form.hospitalId &&
        branch.name.toLowerCase() === name.toLowerCase()
    )) {
      setError("This branch already exists in the selected hospital.");
      return;
    }

    const saved: Branch = {
      ...form,
      id: form.id || `BR-${crypto.randomUUID()}`,
      name,
      location,
    };

    setBranches((previous) =>
      form.id
        ? previous.map((branch) =>
            branch.id === saved.id ? saved : branch
          )
        : [...previous, saved]
    );

    setNotice(form.id
      ? "Branch updated successfully."
      : "Branch registered successfully."
    );

    setForm(null);
    setError("");
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            Hospital branches
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage hospital campuses and branch locations.
          </p>
        </div>

        <Button onClick={() => openForm()}>
          <Plus className="mr-2 size-4" />
          Add branch
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: "Total branches", value: branches.length },
          {
            label: "Active branches",
            value: branches.filter(
              (branch) => branch.status === "Active"
            ).length,
          },
          {
            label: "Inactive branches",
            value: branches.filter(
              (branch) => branch.status === "Inactive"
            ).length,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <p className="text-xs text-slate-600">
              {metric.label}
            </p>

            <p className="mt-1 text-2xl font-bold">
              {metric.value}
            </p>
          </div>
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

      {form && (
        <form
          onSubmit={saveBranch}
          className="space-y-5 rounded-xl border border-teal-200 bg-teal-50/30 p-5"
        >
          <h3 className="text-lg font-semibold">
            {form.id ? "Edit branch" : "Register branch"}
          </h3>

          <div className="grid gap-4 md:grid-cols-2">

            <label className="space-y-2 text-sm font-medium">
              Parent hospital
              <Select
                required
                value={form.hospitalId}
                onChange={(e) =>
                  updateForm("hospitalId", e.target.value)
                }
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
              Branch name
              <Input
                required
                minLength={3}
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  updateForm("name", e.target.value)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              Branch location
              <Input
                required
                minLength={2}
                maxLength={100}
                value={form.location}
                onChange={(e) =>
                  updateForm("location", e.target.value)
                }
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
            <Button type="submit">Save branch</Button>

            <Button
              variant="outline"
              onClick={() => setForm(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

          <Input
            aria-label="Search branches"
            className="pl-10"
            placeholder="Search branches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select
          aria-label="Filter branches by hospital"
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
          aria-label="Filter branch status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </Select>
      </div>

      <p className="text-sm text-slate-500">
        {filtered.length} of {branches.length} branches
      </p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((branch) => (
          <article
            key={branch.id}
            className="rounded-xl border border-slate-200 p-5"
          >
            <div className="flex items-center justify-between">
              <Building2 className="size-6 text-teal-700" />

              <Badge variant={
                branch.status === "Active"
                  ? "success"
                  : "default"
              }>
                {branch.status}
              </Badge>
            </div>

            <h3 className="mt-4 font-semibold">
              {branch.name}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {hospitals.find(
                (hospital) => hospital.id === branch.hospitalId
              )?.name ?? "Unknown hospital"}
            </p>

            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="size-4" />
              {branch.location}
            </p>

            <Button
              variant="outline"
              size="sm"
              className="mt-5 w-full"
              onClick={() => openForm(branch)}
            >
              <Pencil className="mr-2 size-3" />
              Edit branch
            </Button>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="p-8 text-center text-sm text-slate-500">
          No branches match the selected filters.
        </p>
      )}
    </section>
  );
}
