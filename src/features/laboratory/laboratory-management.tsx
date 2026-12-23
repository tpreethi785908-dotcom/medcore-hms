"use client";

import { useState, type FormEvent } from "react";

import {
  FlaskConical,
  Clock,
  CheckCircle2,
  Plus,
  Search,
  Activity,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useDemoSession } from "@/hooks/use-demo-session";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

import type {
  LabOrder,
  LabOrderStatus,
} from "@/types/hospital-services";

const statuses: LabOrderStatus[] = [
  "ORDERED",
  "SAMPLE_COLLECTED",
  "PROCESSING",
  "RESULT_READY",
  "APPROVED",
  "CANCELLED",
];

const statusLabels: Record<LabOrderStatus, string> = {
  ORDERED: "Ordered",
  SAMPLE_COLLECTED: "Sample collected",
  PROCESSING: "Processing",
  RESULT_READY: "Result ready",
  APPROVED: "Approved",
  CANCELLED: "Cancelled",
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function emptyOrder(): LabOrder {
  return {
    id: "",
    hospitalId: "",
    patientId: "",
    doctorId: "",
    medicalRecordId: "",
    testId: "",
    testName: "",
    price: 0,
    priority: "Routine",
    instructions: "",
    orderedAt: "",
    status: "ORDERED",
    result: "",
    resultNotes: "",
    resultAt: "",
    approvedAt: "",
  };
}

export function LaboratoryManagement() {
  const session = useDemoSession();

  const [orders, setOrders] =
    useHospitalServicesData("labOrders");

  const [tests] =
    useHospitalServicesData("labTests");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");

  const [hospitals] =
    useAdministrationData("hospitals");

  const [records] =
    useConsultationData("medicalRecords");

  const [draft, setDraft] =
    useState<LabOrder | null>(null);

  const [viewId, setViewId] = useState("");

  const [resultDraft, setResultDraft] = useState<{
    orderId: string;
    result: string;
    notes: string;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const role = session?.role;

  const canOrder = role === "DOCTOR";

  const canProcess =
    role === "LAB_TECHNICIAN";

  const canRead =
    canOrder ||
    canProcess ||
    role === "HOSPITAL_ADMIN";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const doctorName = (id: string) =>
    doctors.find((item) => item.id === id)?.name ??
    "Unavailable doctor";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const eligibleRecords = records.filter(
    (item) =>
      item.status === "Finalized" &&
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
      doctors.some(
        (doctor) =>
          doctor.id === item.doctorId &&
          doctor.hospitalId === item.hospitalId &&
          doctor.status === "Active"
      )
  );

  const selectedTest = tests.find(
    (item) => item.id === draft?.testId
  );

  const filtered = orders.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      [
        item.id,
        item.testName,
        patientName(item.patientId),
        doctorName(item.doctorId),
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
        item.status === statusFilter
      )
    );
  }).sort(
    (a, b) =>
      b.orderedAt.localeCompare(a.orderedAt)
  );

  const viewed = orders.find(
    (item) => item.id === viewId
  );

  function selectRecord(id: string) {
    if (!draft || !canOrder) return;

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

  function saveOrder(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canOrder || !draft) return;

    const record = eligibleRecords.find(
      (item) =>
        item.id === draft.medicalRecordId
    );

    const test = tests.find(
      (item) =>
        item.id === draft.testId &&
        item.active
    );

    if (!record || !test) {
      setError(
        "Select an eligible medical record and active laboratory test."
      );
      return;
    }

    if (
      !Number.isFinite(test.price) ||
      test.price < 0
    ) {
      setError("Invalid demonstration test price.");
      return;
    }

    if (
      draft.priority !== "Routine" &&
      draft.priority !== "Urgent"
    ) {
      setError("Invalid order priority.");
      return;
    }

    const order: LabOrder = {
      ...draft,
      id: `LAB-${crypto.randomUUID()}`,
      hospitalId: record.hospitalId,
      patientId: record.patientId,
      doctorId: record.doctorId,
      testId: test.id,
      testName: test.name,
      price: test.price,
      instructions: draft.instructions.trim(),
      orderedAt: new Date().toISOString(),
      status: "ORDERED",
    };

    let saveError = "";

    setOrders((previous) => {
      if (
        previous.some(
          (item) => item.id === order.id
        )
      ) {
        saveError = "Duplicate laboratory order identifier.";
        return previous;
      }

      if (
        previous.some(
          (item) =>
            item.medicalRecordId ===
              order.medicalRecordId &&
            item.testId === order.testId &&
            item.status !== "CANCELLED"
        )
      ) {
        saveError =
          "This test has already been ordered for the selected medical record.";
        return previous;
      }

      return [...previous, order];
    });

    if (saveError) {
      setError(saveError);
      return;
    }

    setDraft(null);
    setNotice("Laboratory test ordered successfully.");
  }

  function updateStatus(
    order: LabOrder,
    nextStatus: LabOrderStatus
  ) {
    setError("");
    setNotice("");

    const allowed =
      (
        canProcess &&
        order.status === "ORDERED" &&
        nextStatus === "SAMPLE_COLLECTED"
      ) ||
      (
        canProcess &&
        order.status === "SAMPLE_COLLECTED" &&
        nextStatus === "PROCESSING"
      ) ||
      (
        canOrder &&
        order.status === "ORDERED" &&
        nextStatus === "CANCELLED"
      );

    if (!allowed) return;

    if (
      nextStatus === "CANCELLED" &&
      !window.confirm(
        "Cancel this demonstration laboratory order?"
      )
    ) {
      return;
    }

    let changed = false;

    setOrders((previous) =>
      previous.map((item) => {
        if (
          item.id !== order.id ||
          item.status !== order.status
        ) {
          return item;
        }

        changed = true;

        return {
          ...item,
          status: nextStatus,
        };
      })
    );

    setNotice(
      changed
        ? `Laboratory status updated: ${statusLabels[nextStatus]}.`
        : "The order has changed. Review its current status."
    );
  }

  function saveResult(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canProcess || !resultDraft) return;

    const result = resultDraft.result.trim();
    const notes = resultDraft.notes.trim();

    if (result.length < 3 || result.length > 3000) {
      setError(
        "Enter a fictional result containing 3 to 3000 characters."
      );
      return;
    }

    if (notes.length > 2000) {
      setError("Result notes are too long.");
      return;
    }

    let changed = false;

    setOrders((previous) =>
      previous.map((item) => {
        if (
          item.id !== resultDraft.orderId ||
          item.status !== "PROCESSING"
        ) {
          return item;
        }

        changed = true;

        return {
          ...item,
          result,
          resultNotes: notes,
          resultAt: new Date().toISOString(),
          approvedAt: "",
          status: "RESULT_READY",
        };
      })
    );

    if (!changed) {
      setError(
        "This order is no longer eligible for result entry."
      );
      return;
    }

    setViewId(resultDraft.orderId);
    setResultDraft(null);
    setNotice(
      "Demonstration laboratory result saved. Awaiting doctor approval."
    );
  }

  function approveResult(order: LabOrder) {
    setError("");
    setNotice("");

    if (
      !canOrder ||
      order.status !== "RESULT_READY"
    ) {
      return;
    }

    if (!window.confirm(
      "Approve this fictional laboratory result?"
    )) {
      return;
    }

    let changed = false;

    setOrders((previous) =>
      previous.map((item) => {
        if (
          item.id !== order.id ||
          item.status !== "RESULT_READY" ||
          !item.result.trim() ||
          !item.resultAt
        ) {
          return item;
        }

        changed = true;

        return {
          ...item,
          status: "APPROVED",
          approvedAt: new Date().toISOString(),
        };
      })
    );

    if (!changed) {
      setError(
        "The result is no longer eligible for approval."
      );
      return;
    }

    setNotice(
      "Demonstration laboratory result approved successfully."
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
      label: "Total test orders",
      value: orders.length,
      icon: FlaskConical,
    },
    {
      label: "Awaiting sample",
      value: orders.filter(
        (item) => item.status === "ORDERED"
      ).length,
      icon: Clock,
    },
    {
      label: "In laboratory",
      value: orders.filter(
        (item) =>
          item.status === "SAMPLE_COLLECTED" ||
          item.status === "PROCESSING"
      ).length,
      icon: Activity,
    },
    {
      label: "Approved results",
      value: orders.filter(
        (item) => item.status === "APPROVED"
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
            Laboratory management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Coordinate fictional laboratory orders and sample processing.
          </p>
        </div>

        {canOrder && (
          <Button
            onClick={() => {
              setDraft(emptyOrder());
              setViewId("");
              setError("");
              setNotice("");
            }}
          >
            <Plus className="size-4" />
            Order laboratory test
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. All test orders, prices
        and laboratory results are fictional.
        This interface does not perform diagnostic testing.
        {role === "HOSPITAL_ADMIN" &&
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

      {draft && canOrder && (
        <form
          onSubmit={saveOrder}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            Create laboratory order
          </h2>

          <label className="block space-y-2 text-sm font-medium">
            <span>Finalized medical record</span>

            <Select
              required
              value={draft.medicalRecordId}
              onChange={(event) =>
                selectRecord(event.target.value)
              }
            >
              <option value="">
                Select medical record
              </option>

              {eligibleRecords.map((item) => (
                <option key={item.id} value={item.id}>
                  {patientName(item.patientId)} -{" "}
                  {doctorName(item.doctorId)} -{" "}
                  {item.recordedAt.slice(0, 10)}
                </option>
              ))}
            </Select>

            {eligibleRecords.length === 0 && (
              <span className="block text-xs text-slate-500">
                No eligible finalized medical records available.
              </span>
            )}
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
                Hospital: {hospitalName(draft.hospitalId)}
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span>Laboratory test</span>

              <Select
                required
                value={draft.testId}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    testId: event.target.value,
                  })
                }
              >
                <option value="">Select test</option>

                {tests.filter(
                  (item) => item.active
                ).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {currency.format(item.price)}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Priority</span>

              <Select
                value={draft.priority}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    priority:
                      event.target.value === "Urgent"
                        ? "Urgent"
                        : "Routine",
                  })
                }
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </label>
          </div>

          {selectedTest && (
            <div className="grid gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">
                  Category
                </p>
                <p className="font-medium">
                  {selectedTest.category}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Sample type
                </p>
                <p className="font-medium">
                  {selectedTest.sampleType}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Demo test price
                </p>
                <p className="font-medium">
                  {currency.format(selectedTest.price)}
                </p>
              </div>
            </div>
          )}

          <label className="block space-y-2 text-sm font-medium">
            <span>Order instructions</span>

            <Textarea
              maxLength={1000}
              placeholder="Fictional demonstration instructions"
              value={draft.instructions}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  instructions: event.target.value,
                })
              }
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save laboratory order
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

      {error && !draft && !resultDraft && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {resultDraft && canProcess && (
        <form
          onSubmit={saveResult}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            Enter laboratory result
          </h2>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Fictional results only. Do not enter real
            patient information or use this interface
            for medical diagnosis.
          </div>

          <label className="block space-y-2 text-sm font-medium">
            <span>Laboratory result</span>

            <Textarea
              required
              minLength={3}
              maxLength={3000}
              rows={6}
              placeholder="Enter fictional demonstration result"
              value={resultDraft.result}
              onChange={(event) =>
                setResultDraft({
                  ...resultDraft,
                  result: event.target.value,
                })
              }
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Result notes</span>

            <Textarea
              maxLength={2000}
              placeholder="Optional fictional observations"
              value={resultDraft.notes}
              onChange={(event) =>
                setResultDraft({
                  ...resultDraft,
                  notes: event.target.value,
                })
              }
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save laboratory result
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setResultDraft(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {viewed && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Laboratory order details
            </h2>

            <Button
              variant="outline"
              onClick={() => setViewId("")}
            >
              Close
            </Button>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <p>Patient: {patientName(viewed.patientId)}</p>
            <p>Doctor: {doctorName(viewed.doctorId)}</p>
            <p>Hospital: {hospitalName(viewed.hospitalId)}</p>
            <p>Test: {viewed.testName}</p>
            <p>Priority: {viewed.priority}</p>
            <p>Status: {statusLabels[viewed.status]}</p>
            <p>Price: {currency.format(viewed.price)}</p>
            <p>
              Ordered: {viewed.orderedAt.slice(0, 10)}
            </p>
          </div>

          <div>
            <h3 className="font-semibold">
              Order instructions
            </h3>

            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
              {viewed.instructions || "Not recorded"}
            </p>
          </div>

          <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold">
              Laboratory result
            </h3>

            {viewed.result ? (
              <>
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  DEMONSTRATION ONLY - NOT A CLINICAL LABORATORY REPORT
                </div>

                <p className="whitespace-pre-wrap break-words text-sm">
                  {viewed.result}
                </p>

                <div>
                  <p className="font-medium">
                    Result notes
                  </p>

                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                    {viewed.resultNotes || "Not recorded"}
                  </p>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <p>
                    Result recorded:{" "}
                    {viewed.resultAt
                      ? new Date(viewed.resultAt).toLocaleString()
                      : "Not recorded"}
                  </p>

                  <p>
                    Approved:{" "}
                    {viewed.approvedAt
                      ? new Date(viewed.approvedAt).toLocaleString()
                      : "Awaiting approval"}
                  </p>
                </div>

                {viewed.status === "APPROVED" && (
                  <Badge variant="success">
                    Approved demonstration result
                  </Badge>
                )}

                {canOrder &&
                  viewed.status === "RESULT_READY" && (
                    <Button
                      onClick={() => approveResult(viewed)}
                    >
                      <CheckCircle2 className="size-4" />
                      Approve laboratory result
                    </Button>
                  )}
              </>
            ) : (
              <p className="text-sm text-slate-600">
                No laboratory result has been recorded.
              </p>
            )}

            {canProcess &&
              viewed.status === "PROCESSING" && (
                <Button
                  onClick={() => {
                    setDraft(null);
                    setError("");
                    setNotice("");
                    setResultDraft({
                      orderId: viewed.id,
                      result: "",
                      notes: "",
                    });
                    setViewId("");
                  }}
                >
                  Enter result
                </Button>
              )}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            Laboratory order directory
          </h2>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />

              <Input
                aria-label="Search laboratory orders"
                className="pl-9"
                placeholder="Search laboratory orders..."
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
              <option value="all">All hospitals</option>

              {hospitals.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter order status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>

              {statuses.map((item) => (
                <option key={item} value={item}>
                  {statusLabels[item]}
                </option>
              ))}
            </Select>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {orders.length} orders
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Laboratory test",
                  "Doctor",
                  "Priority",
                  "Price",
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
                    {item.testName}
                  </td>

                  <td className="p-4">
                    {doctorName(item.doctorId)}
                  </td>

                  <td className="p-4">
                    <Badge>{item.priority}</Badge>
                  </td>

                  <td className="p-4">
                    {currency.format(item.price)}
                  </td>

                  <td className="p-4">
                    <Badge>
                      {statusLabels[item.status]}
                    </Badge>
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

                      {canProcess &&
                        item.status === "ORDERED" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              updateStatus(
                                item,
                                "SAMPLE_COLLECTED"
                              )
                            }
                          >
                            Collect sample
                          </Button>
                        )}

                      {canProcess &&
                        item.status === "SAMPLE_COLLECTED" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              updateStatus(
                                item,
                                "PROCESSING"
                              )
                            }
                          >
                            Start processing
                          </Button>
                        )}

                      {canProcess &&
                        item.status === "PROCESSING" && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setDraft(null);
                              setViewId("");
                              setError("");
                              setNotice("");
                              setResultDraft({
                                orderId: item.id,
                                result: "",
                                notes: "",
                              });
                            }}
                          >
                            Enter result
                          </Button>
                        )}

                      {canOrder &&
                        item.status === "RESULT_READY" && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setResultDraft(null);
                              setDraft(null);
                              setError("");
                              setViewId(item.id);
                            }}
                          >
                            Review result
                          </Button>
                        )}

                      {canOrder &&
                        item.status === "ORDERED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateStatus(
                                item,
                                "CANCELLED"
                              )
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
                    colSpan={7}
                    className="p-10 text-center text-slate-500"
                  >
                    No laboratory orders found.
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
