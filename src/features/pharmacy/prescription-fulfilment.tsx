"use client";

import { useState, type FormEvent } from "react";
import { PackageCheck, ClipboardList, Pill } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useDemoSession } from "@/hooks/use-demo-session";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";

import {
  useHospitalServicesData,
  updateHospitalServices,
} from "@/hooks/use-hospital-services-data";

import type {
  PharmacyStock,
  DispensingItem,
  DispensingRecord,
} from "@/types/hospital-services";

type Selection = {
  stockId: string;
  quantity: number;
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function validExpiry(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value >= today()
  );
}

function matchesStock(
  stock: PharmacyStock,
  hospitalId: string,
  medicine: string
) {
  return (
    stock.hospitalId === hospitalId &&
    stock.medicineName.trim().toLowerCase() ===
      medicine.trim().toLowerCase() &&
    stock.active &&
    validExpiry(stock.expiryDate) &&
    Number.isInteger(stock.quantity) &&
    stock.quantity > 0 &&
    Number.isFinite(stock.unitPrice) &&
    stock.unitPrice >= 0
  );
}

export function PrescriptionFulfilment() {
  const session = useDemoSession();

  const [prescriptions] =
    useConsultationData("prescriptions");

  const [stock] =
    useHospitalServicesData("pharmacyStock");

  const [records] =
    useHospitalServicesData("dispensingRecords");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");

  const [hospitals] =
    useAdministrationData("hospitals");

  const [prescriptionId, setPrescriptionId] =
    useState("");

  const [selections, setSelections] =
    useState<Record<string, Selection>>({});

  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const canManage = session?.role === "PHARMACIST";

  const canRead =
    canManage ||
    session?.role === "HOSPITAL_ADMIN";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const doctorName = (id: string) =>
    doctors.find((item) => item.id === id)?.name ??
    "Unavailable doctor";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const eligible = prescriptions.filter(
    (item) =>
      item.status === "Issued" &&
      item.items.length > 0 &&
      hospitals.some(
        (hospital) =>
          hospital.id === item.hospitalId &&
          hospital.status === "Active"
      ) &&
      patients.some(
        (patient) =>
          patient.id === item.patientId &&
          patient.hospitalId === item.hospitalId &&
          patient.status === "Active"
      ) &&
      !records.some(
        (record) =>
          record.prescriptionId === item.id
      )
  );

  const selected = eligible.find(
    (item) => item.id === prescriptionId
  );

  function choosePrescription(id: string) {
    setPrescriptionId(id);
    setSelections({});
    setNotes("");
    setError("");
    setNotice("");
  }

  function updateSelection(
    itemId: string,
    update: Partial<Selection>
  ) {
    setSelections((previous) => ({
      ...previous,
      [itemId]: {
        ...(previous[itemId] ?? {
          stockId: "",
          quantity: 1,
        }),
        ...update,
      },
    }));
  }

  function dispense(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage || !selected) {
      setError("Select an eligible issued prescription.");
      return;
    }

    if (notes.trim().length > 1000) {
      setError("Dispensing notes are too long.");
      return;
    }

    try {
      updateHospitalServices((previous) => {
        if (
          previous.dispensingRecords.some(
            (item) =>
              item.prescriptionId === selected.id
          )
        ) {
          throw new Error(
            "This prescription has already been dispensed."
          );
        }

        const required = new Map<string, number>();
        const items: DispensingItem[] = [];

        for (const medicine of selected.items) {
          const choice = selections[medicine.id];

          if (
            !choice ||
            !choice.stockId ||
            !Number.isInteger(choice.quantity) ||
            choice.quantity < 1 ||
            choice.quantity > 1000000
          ) {
            throw new Error(
              `Select a valid batch and quantity for ${medicine.medicine}.`
            );
          }

          const batch = previous.pharmacyStock.find(
            (item) => item.id === choice.stockId
          );

          if (
            !batch ||
            !matchesStock(
              batch,
              selected.hospitalId,
              medicine.medicine
            )
          ) {
            throw new Error(
              `The selected batch for ${medicine.medicine} is unavailable or expired.`
            );
          }

          const quantity =
            (required.get(batch.id) ?? 0) +
            choice.quantity;

          if (quantity > batch.quantity) {
            throw new Error(
              `Insufficient stock for ${medicine.medicine}.`
            );
          }

          required.set(batch.id, quantity);

          items.push({
            id: `DISP-ITEM-${crypto.randomUUID()}`,
            prescriptionItemId: medicine.id,
            stockId: batch.id,
            medicineName: medicine.medicine,
            quantity: choice.quantity,
            unitPrice: batch.unitPrice,
          });
        }

        const record: DispensingRecord = {
          id: `DISP-${crypto.randomUUID()}`,
          hospitalId: selected.hospitalId,
          patientId: selected.patientId,
          prescriptionId: selected.id,
          items,
          dispensedAt: new Date().toISOString(),
          notes: notes.trim(),
          status: "Dispensed",
        };

        return {
          ...previous,
          pharmacyStock: previous.pharmacyStock.map(
            (item) => ({
              ...item,
              quantity:
                item.quantity -
                (required.get(item.id) ?? 0),
            })
          ),
          dispensingRecords: [
            ...previous.dispensingRecords,
            record,
          ],
        };
      });

      choosePrescription("");

      setNotice(
        "Demonstration prescription dispensed successfully. Inventory quantities updated."
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to complete dispensing."
      );
    }
  }

  if (!session || !canRead) return null;

  const estimatedTotal = selected?.items.reduce(
    (total, medicine) => {
      const choice = selections[medicine.id];

      const batch = stock.find(
        (item) => item.id === choice?.stockId
      );

      return total + (
        batch &&
        choice &&
        Number.isInteger(choice.quantity) &&
        choice.quantity > 0
          ? batch.unitPrice * choice.quantity
          : 0
      );
    },
    0
  ) ?? 0;

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header>
        <p className="text-sm font-medium text-teal-700">
          Prescription services
        </p>

        <h2 className="mt-1 text-xl font-bold">
          Prescription fulfilment
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Match fictional prescriptions with available
          medicine batches and record simulated dispensing.
        </p>
      </header>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Demonstration only. Quantities entered here
        are fictional inventory units, not clinical
        dosage recommendations.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Awaiting fulfilment",
            value: eligible.length,
            icon: ClipboardList,
          },
          {
            label: "Dispensed prescriptions",
            value: records.length,
            icon: PackageCheck,
          },
          {
            label: "Dispensed units",
            value: records.reduce(
              (total, record) =>
                total + record.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                ),
              0
            ),
            icon: Pill,
          },
        ].map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex justify-between gap-2">
              <p className="text-sm text-slate-600">
                {label}
              </p>

              <Icon className="size-5 text-teal-700" />
            </div>

            <p className="mt-2 text-2xl font-bold">
              {value}
            </p>
          </article>
        ))}
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-lg bg-teal-50 p-4 text-sm text-teal-800"
        >
          {notice}
        </p>
      )}

      {canManage && (
        <form
          onSubmit={dispense}
          className="space-y-5 rounded-lg border border-slate-200 p-4"
        >
          <label className="block space-y-2 text-sm font-medium">
            <span>Issued prescription</span>

            <Select
              required
              value={prescriptionId}
              onChange={(event) =>
                choosePrescription(event.target.value)
              }
            >
              <option value="">
                Select issued prescription
              </option>

              {eligible.map((item) => (
                <option key={item.id} value={item.id}>
                  {patientName(item.patientId)} -{" "}
                  {doctorName(item.doctorId)} -{" "}
                  {item.issuedAt.slice(0, 10)}
                </option>
              ))}
            </Select>
          </label>

          {eligible.length === 0 && (
            <p className="text-sm text-slate-500">
              No eligible issued prescriptions awaiting fulfilment.
            </p>
          )}

          {selected && (
            <>
              <div className="grid gap-2 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <p>
                  Patient: {patientName(selected.patientId)}
                </p>

                <p>
                  Doctor: {doctorName(selected.doctorId)}
                </p>

                <p className="sm:col-span-2">
                  Hospital: {hospitalName(selected.hospitalId)}
                </p>
              </div>

              {selected.items.map((medicine) => {
                const batches = stock.filter(
                  (item) =>
                    matchesStock(
                      item,
                      selected.hospitalId,
                      medicine.medicine
                    )
                ).sort(
                  (a, b) =>
                    a.expiryDate.localeCompare(b.expiryDate)
                );

                const choice = selections[medicine.id];

                return (
                  <article
                    key={medicine.id}
                    className="space-y-3 rounded-lg border border-slate-200 p-4"
                  >
                    <h3 className="font-semibold">
                      {medicine.medicine}
                    </h3>

                    <p className="text-sm text-slate-600">
                      {medicine.dosage} |{" "}
                      {medicine.frequency} |{" "}
                      {medicine.duration}
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2 text-sm font-medium">
                        <span>Available medicine batch</span>

                        <Select
                          required
                          value={choice?.stockId ?? ""}
                          onChange={(event) =>
                            updateSelection(
                              medicine.id,
                              {
                                stockId: event.target.value,
                              }
                            )
                          }
                        >
                          <option value="">
                            Select medicine batch
                          </option>

                          {batches.map((batch) => (
                            <option
                              key={batch.id}
                              value={batch.id}
                            >
                              {batch.batchNumber} -{" "}
                              {batch.quantity} units -{" "}
                              {currency.format(batch.unitPrice)}
                            </option>
                          ))}
                        </Select>
                      </label>

                      <label className="space-y-2 text-sm font-medium">
                        <span>Demo dispensing quantity</span>

                        <Input
                          required
                          type="number"
                          min={1}
                          max={1000000}
                          step={1}
                          value={
                            choice
                              ? Number.isFinite(choice.quantity)
                                ? choice.quantity
                                : ""
                              : 1
                          }
                          onChange={(event) =>
                            updateSelection(
                              medicine.id,
                              {
                                quantity:
                                  event.target.valueAsNumber,
                              }
                            )
                          }
                        />
                      </label>
                    </div>

                    {batches.length === 0 && (
                      <p className="text-sm text-amber-700">
                        No matching active, unexpired
                        stock is available at this hospital.
                        Add a matching fictional medicine
                        batch in the inventory above.
                      </p>
                    )}
                  </article>
                );
              })}

              <label className="block space-y-2 text-sm font-medium">
                <span>Dispensing notes</span>

                <Textarea
                  maxLength={1000}
                  placeholder="Optional demonstration notes"
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                />
              </label>

              <div className="rounded-lg bg-teal-50 p-4">
                <p className="text-sm text-teal-800">
                  Estimated demonstration charge
                </p>

                <p className="mt-1 text-xl font-bold text-teal-900">
                  {currency.format(estimatedTotal)}
                </p>
              </div>

              <Button type="submit">
                <PackageCheck className="size-4" />
                Confirm dispensing
              </Button>
            </>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </form>
      )}

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">
          Dispensing history
        </h3>

        {records.length === 0 && (
          <p className="rounded-lg bg-slate-50 p-5 text-sm text-slate-500">
            No prescriptions have been dispensed.
          </p>
        )}

        {records.map((record) => (
          <article
            key={record.id}
            className="space-y-3 rounded-lg border border-slate-200 p-4"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {patientName(record.patientId)}
                </p>

                <p className="text-sm text-slate-500">
                  {hospitalName(record.hospitalId)} -{" "}
                  {record.dispensedAt.slice(0, 10)}
                </p>
              </div>

              <Badge variant="success">
                Dispensed
              </Badge>
            </div>

            {record.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-sm"
              >
                <span>
                  {item.medicineName} x {item.quantity}
                </span>

                <span>
                  {currency.format(
                    item.quantity * item.unitPrice
                  )}
                </span>
              </div>
            ))}

            <p className="border-t pt-3 font-semibold">
              Total:{" "}
              {currency.format(
                record.items.reduce(
                  (sum, item) =>
                    sum + item.quantity * item.unitPrice,
                  0
                )
              )}
            </p>

            {record.notes && (
              <p className="break-words text-sm text-slate-600">
                Notes: {record.notes}
              </p>
            )}
          </article>
        ))}
      </section>
    </section>
  );
}
