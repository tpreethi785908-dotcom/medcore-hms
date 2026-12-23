"use client";

import { useState, type FormEvent } from "react";
import {
  BedDouble,
  Building2,
  Activity,
  Plus,
  Search,
  Pencil,
} from "lucide-react";
import { useAdministrationData } from "@/hooks/use-administration-data";
import type { Ward } from "@/types/administration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const wardTypes = [
  "General",
  "ICU",
  "Private",
  "Emergency",
  "Pediatric",
  "Maternity",
  "Isolation",
];

const emptyWard: Ward = {
  id: "",
  hospitalId: "",
  name: "",
  type: "",
  totalBeds: 1,
  occupiedBeds: 0,
  status: "Active",
};

export function WardManagement() {
  const [records, setRecords] = useAdministrationData("wards");
  const [hospitals] = useAdministrationData("hospitals");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [hospitalFilter, setHospitalFilter] = useState("All");
  const [form, setForm] = useState<Ward | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeWards = records.filter(
    (item) => item.status === "Active"
  );

  const totalBeds = activeWards.reduce(
    (sum, item) => sum + item.totalBeds,
    0
  );

  const occupiedBeds = activeWards.reduce(
    (sum, item) => sum + item.occupiedBeds,
    0
  );

  const availableBeds = totalBeds - occupiedBeds;

  const occupancy = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  const filtered = records.filter((item) => {
    const query = search.trim().toLowerCase();

    const hospitalName = hospitals.find(
      (hospital) => hospital.id === item.hospitalId
    )?.name ?? "";

    const matchesSearch = [
      item.name,
      item.type,
      hospitalName,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesSearch &&
      (typeFilter === "All" || item.type === typeFilter) &&
      (hospitalFilter === "All" ||
        item.hospitalId === hospitalFilter);
  });

  function openForm(ward?: Ward) {
    setError("");
    setNotice("");
    setForm(ward ? { ...ward } : { ...emptyWard });
  }

  function updateForm<K extends keyof Ward>(
    key: K,
    value: Ward[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveWard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();

    if (
      name.length < 3 ||
      !wardTypes.includes(form.type) ||
      !hospitals.some((item) => item.id === form.hospitalId)
    ) {
      setError("Complete all required ward details.");
      return;
    }

    if (
      !Number.isInteger(form.totalBeds) ||
      !Number.isInteger(form.occupiedBeds) ||
      form.totalBeds < 1 ||
      form.totalBeds > 1000 ||
      form.occupiedBeds < 0 ||
      form.occupiedBeds > form.totalBeds
    ) {
      setError(
        "Occupied beds must be between zero and the total bed capacity."
      );
      return;
    }

    if (
      form.status === "Inactive" &&
      form.occupiedBeds > 0
    ) {
      setError(
        "A ward with occupied beds cannot be marked inactive."
      );
      return;
    }

    if (records.some(
      (item) =>
        item.id !== form.id &&
        item.hospitalId === form.hospitalId &&
        item.name.toLowerCase() === name.toLowerCase()
    )) {
      setError("This ward already exists in the selected hospital.");
      return;
    }

    const saved: Ward = {
      ...form,
      id: form.id || `WRD-${crypto.randomUUID()}`,
      name,
    };

    setRecords((previous) =>
      form.id
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(form.id
      ? "Ward updated successfully."
      : "Ward registered successfully."
    );

    setForm(null);
    setError("");
  }

  const metrics = [
    {
      label: "Active wards",
      value: activeWards.length,
      icon: Building2,
    },
    {
      label: "Total operational beds",
      value: totalBeds,
      icon: BedDouble,
    },
    {
      label: "Occupied beds",
      value: occupiedBeds,
      icon: UsersIcon,
    },
    {
      label: "Available beds",
      value: availableBeds,
      icon: BedDouble,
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
            Ward and bed management
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Monitor ward capacity and operational bed availability.
          </p>
        </div>

        <Button onClick={() => openForm()}>
          <Plus className="mr-2 size-4" />
          Add ward
        </Button>
      </section>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration workspace. Bed counts are fictional.
        Demo changes are saved in this browser when storage is available.
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <metric.icon className="mb-4 size-5 text-teal-700" />

            <p className="text-sm text-slate-600">
              {metric.label}
            </p>

            <p className="mt-1 text-3xl font-bold">
              {metric.value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold">
              <Activity className="size-5 text-teal-700" />
              Overall bed occupancy
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {occupiedBeds} occupied out of {totalBeds} operational beds
            </p>
          </div>

          <p className="text-3xl font-bold text-teal-700">
            {occupancy}%
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Overall bed occupancy"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={occupancy}
          className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-teal-600 transition-all"
            style={{ width: `${occupancy}%` }}
          />
        </div>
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
            {form.id ? "Edit ward" : "Register ward"}
          </h2>

          <form onSubmit={saveWard} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">

              <label className="space-y-2 text-sm font-medium">
                Ward name
                <Input
                  required
                  minLength={3}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Hospital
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
                Ward type
                <Select
                  required
                  value={form.type}
                  onChange={(e) => updateForm("type", e.target.value)}
                >
                  <option value="">Select ward type</option>

                  {wardTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="space-y-2 text-sm font-medium">
                Total beds
                <Input
                  required
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={form.totalBeds}
                  onChange={(e) =>
                    updateForm("totalBeds", Number(e.target.value))
                  }
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                Occupied beds
                <Input
                  required
                  type="number"
                  min={0}
                  max={form.totalBeds}
                  step={1}
                  value={form.occupiedBeds}
                  onChange={(e) =>
                    updateForm("occupiedBeds", Number(e.target.value))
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
              <Button type="submit">Save ward</Button>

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

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold">Ward directory</h2>

        <p className="mt-1 text-sm text-slate-500">
          {filtered.length} of {records.length} wards
        </p>

        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

            <Input
              aria-label="Search wards"
              className="pl-10"
              placeholder="Search wards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select
            aria-label="Filter ward type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All ward types</option>

            {wardTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter wards by hospital"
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
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ward) => {
            const percentage = Math.round(
              (ward.occupiedBeds / ward.totalBeds) * 100
            );

            return (
              <article
                key={ward.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex items-center justify-between">
                  <BedDouble className="size-6 text-teal-700" />

                  <Badge variant={
                    ward.status === "Active" ? "success" : "default"
                  }>
                    {ward.status}
                  </Badge>
                </div>

                <h3 className="mt-4 text-lg font-semibold">
                  {ward.name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {hospitals.find(
                    (item) => item.id === ward.hospitalId
                  )?.name}
                </p>

                <p className="mt-2 text-sm font-medium text-teal-700">
                  {ward.type}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <p className="text-lg font-bold">{ward.totalBeds}</p>
                    <p className="text-xs text-slate-500">Total</p>
                  </div>

                  <div className="rounded-lg bg-amber-50 p-2">
                    <p className="text-lg font-bold text-amber-700">
                      {ward.occupiedBeds}
                    </p>
                    <p className="text-xs text-slate-600">Occupied</p>
                  </div>

                  <div className="rounded-lg bg-green-50 p-2">
                    <p className="text-lg font-bold text-green-700">
                      {ward.status === "Active"
                        ? ward.totalBeds - ward.occupiedBeds
                        : 0}
                    </p>
                    <p className="text-xs text-slate-600">Available</p>
                  </div>
                </div>

                <div className="mt-5 flex justify-between text-sm">
                  <span>Occupancy</span>
                  <span className="font-semibold">{percentage}%</span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${ward.name} occupancy`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percentage}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className={`h-full rounded-full ${
                      percentage >= 90
                        ? "bg-red-500"
                        : percentage >= 75
                          ? "bg-amber-500"
                          : "bg-teal-600"
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="mt-5 w-full"
                  onClick={() => openForm(ward)}
                >
                  <Pencil className="mr-2 size-3" />
                  Edit ward
                </Button>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No wards match the selected filters.
          </p>
        )}
      </section>
    </div>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return <Activity className={className} />;
}
