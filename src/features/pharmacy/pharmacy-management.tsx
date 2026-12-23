"use client";

import { useState, type FormEvent } from "react";

import {
  Package,
  Pill,
  AlertTriangle,
  CalendarDays,
  Plus,
  Search,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

import { useDemoSession } from "@/hooks/use-demo-session";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

import type {
  PharmacyStock,
} from "@/types/hospital-services";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function today(): string {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function stockStatus(item: PharmacyStock) {
  if (!item.active) return "Inactive";

  if (
    !validDate(item.expiryDate) ||
    item.expiryDate < today()
  ) {
    return "Expired";
  }

  if (item.quantity === 0) {
    return "Out of stock";
  }

  if (item.quantity <= item.reorderLevel) {
    return "Low stock";
  }

  return "Available";
}

function emptyStock(): PharmacyStock {
  return {
    id: "",
    hospitalId: "",
    medicineName: "",
    category: "Fictional demonstration",
    batchNumber: "",
    expiryDate: "",
    quantity: 0,
    reorderLevel: 10,
    unitPrice: 0,
    active: true,
  };
}

export function PharmacyManagement() {
  const session = useDemoSession();

  const [stock, setStock] =
    useHospitalServicesData("pharmacyStock");

  const [hospitals] =
    useAdministrationData("hospitals");

  const [dispensingRecords] =
    useHospitalServicesData("dispensingRecords");

  const [draft, setDraft] =
    useState<PharmacyStock | null>(null);

  const [search, setSearch] = useState("");

  const [hospitalFilter, setHospitalFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const role = session?.role;

  const canManage = role === "PHARMACIST";

  const canRead =
    canManage || role === "HOSPITAL_ADMIN";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const activeHospitals = hospitals.filter(
    (item) => item.status === "Active"
  );

  const filtered = stock.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      [
        item.medicineName,
        item.batchNumber,
        item.category,
        hospitalName(item.hospitalId),
      ].some((value) =>
        value.toLowerCase().includes(query)
      ) &&
      (
        hospitalFilter === "all" ||
        item.hospitalId === hospitalFilter
      ) &&
      (
        statusFilter === "all" ||
        stockStatus(item) === statusFilter
      )
    );
  }).sort((a, b) =>
    a.medicineName.localeCompare(b.medicineName)
  );

  function saveStock(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage || !draft) return;

    const medicineName = draft.medicineName.trim();
    const category = draft.category.trim();
    const batchNumber =
      draft.batchNumber.trim().toUpperCase();

    if (
      !activeHospitals.some(
        (item) => item.id === draft.hospitalId
      )
    ) {
      setError("Select an active hospital.");
      return;
    }

    if (
      medicineName.length < 2 ||
      medicineName.length > 120 ||
      category.length < 2 ||
      category.length > 80 ||
      batchNumber.length < 2 ||
      batchNumber.length > 80
    ) {
      setError(
        "Enter a valid medicine name, category and batch number."
      );
      return;
    }

    if (!validDate(draft.expiryDate)) {
      setError("Enter a valid expiry date.");
      return;
    }

    if (
      draft.active &&
      draft.expiryDate < today()
    ) {
      setError(
        "Expired stock cannot be marked active."
      );
      return;
    }

    if (
      !Number.isInteger(draft.quantity) ||
      draft.quantity < 0 ||
      draft.quantity > 1000000 ||
      !Number.isInteger(draft.reorderLevel) ||
      draft.reorderLevel < 0 ||
      draft.reorderLevel > 1000000
    ) {
      setError(
        "Quantity and reorder level must be whole numbers from 0 to 1000000."
      );
      return;
    }

    if (
      !Number.isFinite(draft.unitPrice) ||
      draft.unitPrice < 0 ||
      draft.unitPrice > 1000000
    ) {
      setError("Enter a valid demonstration unit price.");
      return;
    }

    const editing = Boolean(draft.id);

    const item: PharmacyStock = {
      ...draft,
      id: draft.id || `STOCK-${crypto.randomUUID()}`,
      medicineName,
      category,
      batchNumber,
      unitPrice:
        Math.round(draft.unitPrice * 100) / 100,
    };

    let saveError = "";

    setStock((previous) => {
      const existing = previous.find(
        (entry) => entry.id === item.id
      );

      if (editing && !existing) {
        saveError = "The stock entry no longer exists.";
        return previous;
      }

      if (!editing && existing) {
        saveError = "Duplicate stock identifier.";
        return previous;
      }

      const hasDispensingHistory =
        dispensingRecords.some(
          (record) =>
            record.items.some(
              (line) => line.stockId === item.id
            )
        );

      if (
        existing &&
        hasDispensingHistory &&
        (
          existing.hospitalId !== item.hospitalId ||
          existing.medicineName.toLowerCase() !==
            item.medicineName.toLowerCase() ||
          existing.batchNumber !== item.batchNumber
        )
      ) {
        saveError =
          "Stock identity cannot be changed after dispensing.";
        return previous;
      }

      if (
        previous.some(
          (entry) =>
            entry.id !== item.id &&
            entry.hospitalId === item.hospitalId &&
            entry.medicineName.toLowerCase() ===
              item.medicineName.toLowerCase() &&
            entry.batchNumber.toUpperCase() ===
              item.batchNumber
        )
      ) {
        saveError =
          "This medicine batch already exists in the selected hospital.";
        return previous;
      }

      return editing
        ? previous.map((entry) =>
            entry.id === item.id ? item : entry
          )
        : [...previous, item];
    });

    if (saveError) {
      setError(saveError);
      return;
    }

    setDraft(null);

    setNotice(
      editing
        ? "Medicine inventory updated successfully."
        : "Medicine inventory added successfully."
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
      label: "Medicine batches",
      value: stock.length,
      icon: Pill,
    },
    {
      label: "Available stock units",
      value: stock.filter(
        (item) =>
          item.active &&
          validDate(item.expiryDate) &&
          item.expiryDate >= today() &&
          activeHospitals.some(
            (hospital) =>
              hospital.id === item.hospitalId
          )
      ).reduce(
        (total, item) => total + item.quantity,
        0
      ),
      icon: Package,
    },
    {
      label: "Low or out of stock",
      value: stock.filter(
        (item) =>
          stockStatus(item) === "Low stock" ||
          stockStatus(item) === "Out of stock"
      ).length,
      icon: AlertTriangle,
    },
    {
      label: "Expired batches",
      value: stock.filter(
        (item) =>
          !validDate(item.expiryDate) ||
          item.expiryDate < today()
      ).length,
      icon: CalendarDays,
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
            Pharmacy management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage medicine batches, stock levels and expiry dates.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={() => {
              setDraft(emptyStock());
              setError("");
              setNotice("");
            }}
          >
            <Plus className="size-4" />
            Add medicine stock
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. Medicine names, prices
        and stock quantities are fictional.
        Not intended for real medicine dispensing.
        {!canManage &&
          " Your role has read-only access."}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              {value.toLocaleString("en-IN")}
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
          onSubmit={saveStock}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            {draft.id
              ? "Edit medicine stock"
              : "Add medicine stock"}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span>Hospital</span>

              <Select
                required
                value={draft.hospitalId}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    hospitalId: event.target.value,
                  })
                }
              >
                <option value="">
                  Select hospital
                </option>

                {activeHospitals.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Medicine name</span>

              <Input
                required
                minLength={2}
                maxLength={120}
                placeholder="Demo Medicine A"
                value={draft.medicineName}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    medicineName: event.target.value,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Category</span>

              <Input
                required
                maxLength={80}
                value={draft.category}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    category: event.target.value,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Batch number</span>

              <Input
                required
                maxLength={80}
                placeholder="DEMO-BATCH-004"
                value={draft.batchNumber}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    batchNumber: event.target.value,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Expiry date</span>

              <Input
                required
                type="date"
                value={draft.expiryDate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    expiryDate: event.target.value,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Available quantity</span>

              <Input
                required
                type="number"
                min={0}
                max={1000000}
                step={1}
                value={Number.isFinite(draft.quantity)
                  ? draft.quantity
                  : ""}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    quantity: event.target.valueAsNumber,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Low-stock threshold</span>

              <Input
                required
                type="number"
                min={0}
                max={1000000}
                step={1}
                value={Number.isFinite(draft.reorderLevel)
                  ? draft.reorderLevel
                  : ""}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    reorderLevel: event.target.valueAsNumber,
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Unit price (INR)</span>

              <Input
                required
                type="number"
                min={0}
                max={1000000}
                step="0.01"
                value={Number.isFinite(draft.unitPrice)
                  ? draft.unitPrice
                  : ""}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    unitPrice: event.target.valueAsNumber,
                  })
                }
              />
            </label>
          </div>

          <label className="flex items-center gap-3 text-sm font-medium">
            <Checkbox
              checked={draft.active}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  active: event.target.checked,
                })
              }
            />

            Active medicine batch
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save medicine stock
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

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            Medicine inventory
          </h2>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />

              <Input
                aria-label="Search medicine inventory"
                className="pl-9"
                placeholder="Search medicine or batch..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <Select
              aria-label="Filter hospital"
              value={hospitalFilter}
              onChange={(event) =>
                setHospitalFilter(event.target.value)
              }
            >
              <option value="all">
                All hospitals
              </option>

              {hospitals.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter stock status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">
                All stock statuses
              </option>

              {[
                "Available",
                "Low stock",
                "Out of stock",
                "Expired",
                "Inactive",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {stock.length} batches
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Medicine",
                  "Hospital",
                  "Batch",
                  "Expiry",
                  "Quantity",
                  "Unit price",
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
              {filtered.map((item) => {
                const status = stockStatus(item);

                return (
                  <tr key={item.id}>
                    <td className="p-4">
                      <p className="font-medium">
                        {item.medicineName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.category}
                      </p>
                    </td>

                    <td className="p-4">
                      {hospitalName(item.hospitalId)}
                    </td>

                    <td className="p-4">
                      {item.batchNumber}
                    </td>

                    <td className="p-4">
                      {item.expiryDate}
                    </td>

                    <td className="p-4">
                      <p className="font-medium">
                        {item.quantity}
                      </p>

                      <p className="text-xs text-slate-500">
                        Reorder at {item.reorderLevel}
                      </p>
                    </td>

                    <td className="p-4">
                      {currency.format(item.unitPrice)}
                    </td>

                    <td className="p-4">
                      <Badge
                        variant={
                          status === "Available"
                            ? "success"
                            : status === "Low stock"
                              ? "warning"
                              : status === "Expired" ||
                                status === "Out of stock"
                                ? "danger"
                                : "default"
                        }
                      >
                        {status}
                      </Badge>
                    </td>

                    <td className="p-4">
                      {canManage ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDraft({ ...item });
                            setError("");
                            setNotice("");
                          }}
                        >
                          <Pencil className="size-4" />
                          Edit
                        </Button>
                      ) : (
                        <span className="text-slate-500">
                          Read only
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-slate-500"
                  >
                    No medicine stock found.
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
