"use client";

import { useState, type FormEvent } from "react";

import {
  Receipt,
  Wallet,
  IndianRupee,
  Plus,
  Search,
  Printer,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
  Invoice,
  InvoiceItem,
  Payment,
} from "@/types/hospital-services";

type Charge = Omit<InvoiceItem, "id">;

const methods: Payment["method"][] = [
  "Demo cash",
  "Demo card",
  "Demo UPI",
  "Demo bank transfer",
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function paise(value: number) {
  return Math.round(value * 100);
}

function money(value: number) {
  return currency.format(value / 100);
}

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function totals(
  items: Charge[],
  discount: number,
  taxRate: number
) {
  const subtotal = items.reduce(
    (sum, item) =>
      sum + paise(item.unitPrice) * item.quantity,
    0
  );

  const discountAmount = paise(discount);
  const taxable = Math.max(0, subtotal - discountAmount);
  const tax = Math.round(taxable * taxRate / 100);

  return {
    subtotal,
    discount: discountAmount,
    tax,
    total: taxable + tax,
  };
}

function paidAmount(
  invoiceId: string,
  payments: Payment[]
) {
  return payments.filter(
    (item) => item.invoiceId === invoiceId
  ).reduce(
    (sum, item) => sum + paise(item.amount),
    0
  );
}

function chargeKey(item: Charge) {
  return `${item.category}:${item.referenceId}`;
}

export function BillingManagement() {
  const session = useDemoSession();

  const [invoices] =
    useHospitalServicesData("invoices");

  const [payments] =
    useHospitalServicesData("payments");

  const [labOrders] =
    useHospitalServicesData("labOrders");

  const [dispensingRecords] =
    useHospitalServicesData("dispensingRecords");

  const [appointments] =
    useConsultationData("appointments");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");

  const [hospitals] =
    useAdministrationData("hospitals");

  const [creating, setCreating] = useState(false);
  const [hospitalId, setHospitalId] = useState("");
  const [patientId, setPatientId] = useState("");

  const [selectedKeys, setSelectedKeys] =
    useState<string[]>([]);

  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [viewId, setViewId] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [amount, setAmount] = useState(0);

  const [method, setMethod] =
    useState<Payment["method"]>("Demo cash");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const canManage = session?.role === "ACCOUNTANT";

  const canRead =
    canManage ||
    session?.role === "HOSPITAL_ADMIN";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const activeHospitals = hospitals.filter(
    (item) => item.status === "Active"
  );

  const eligiblePatients = patients.filter(
    (item) =>
      item.hospitalId === hospitalId &&
      item.status === "Active"
  );

  const usedCharges = new Set(
    invoices.filter(
      (item) => item.status !== "Cancelled"
    ).flatMap(
      (item) => item.items.map(chargeKey)
    )
  );

  const charges: Charge[] = [
    ...appointments.filter(
      (item) =>
        item.hospitalId === hospitalId &&
        item.patientId === patientId &&
        item.status === "COMPLETED"
    ).flatMap((item): Charge[] => {
      const doctor = doctors.find(
        (entry) =>
          entry.id === item.doctorId &&
          entry.hospitalId === item.hospitalId
      );

      if (!doctor) return [];

      return [{
        category: "Consultation",
        description: `Consultation - ${doctor.name}`,
        referenceId: item.id,
        quantity: 1,
        unitPrice: doctor.consultationFee,
      }];
    }),

    ...labOrders.filter(
      (item) =>
        item.hospitalId === hospitalId &&
        item.patientId === patientId &&
        item.status === "APPROVED"
    ).map((item): Charge => ({
      category: "Laboratory",
      description: item.testName,
      referenceId: item.id,
      quantity: 1,
      unitPrice: item.price,
    })),

    ...dispensingRecords.filter(
      (item) =>
        item.hospitalId === hospitalId &&
        item.patientId === patientId
    ).flatMap((record) =>
      record.items.map((item): Charge => ({
        category: "Pharmacy",
        description: item.medicineName,
        referenceId: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      }))
    ),
  ].filter(
    (item) =>
      !usedCharges.has(chargeKey(item)) &&
      Number.isFinite(item.unitPrice) &&
      item.unitPrice >= 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
  );

  const selectedCharges = charges.filter(
    (item) => selectedKeys.includes(chargeKey(item))
  );

  const preview = totals(
    selectedCharges,
    Number.isFinite(discount) ? discount : 0,
    Number.isFinite(taxRate) ? taxRate : 0
  );

  const viewed = invoices.find(
    (item) => item.id === viewId
  );

  const paying = invoices.find(
    (item) => item.id === paymentId
  );

  const filtered = invoices.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      [
        item.id,
        patientName(item.patientId),
        hospitalName(item.hospitalId),
      ].some((value) =>
        value.toLowerCase().includes(query)
      ) &&
      (
        statusFilter === "all" ||
        item.status === statusFilter
      )
    );
  }).sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt)
  );

  function resetForm() {
    setHospitalId("");
    setPatientId("");
    setSelectedKeys([]);
    setDiscount(0);
    setTaxRate(0);
    setDueDate(today());
    setNotes("");
    setError("");
  }

  function createInvoice(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage) return;

    if (
      !activeHospitals.some(
        (item) => item.id === hospitalId
      ) ||
      !eligiblePatients.some(
        (item) => item.id === patientId
      )
    ) {
      setError("Select an active hospital and patient.");
      return;
    }

    if (
      selectedCharges.length === 0 ||
      selectedCharges.length !== selectedKeys.length
    ) {
      setError("Select valid, unbilled service charges.");
      return;
    }

    if (
      !Number.isFinite(discount) ||
      discount < 0 ||
      paise(discount) > preview.subtotal ||
      !Number.isFinite(taxRate) ||
      taxRate < 0 ||
      taxRate > 100
    ) {
      setError("Enter a valid discount and tax rate.");
      return;
    }

    if (
      !validDate(dueDate) ||
      dueDate < today()
    ) {
      setError("Due date cannot be before today.");
      return;
    }

    if (
      !Number.isSafeInteger(preview.total) ||
      preview.total <= 0 ||
      notes.trim().length > 1000
    ) {
      setError("Invalid invoice total or notes.");
      return;
    }

    try {
      updateHospitalServices((previous) => {
        const existingKeys = new Set(
          previous.invoices.filter(
            (item) => item.status !== "Cancelled"
          ).flatMap(
            (item) => item.items.map(chargeKey)
          )
        );

        if (
          selectedCharges.some(
            (item) => existingKeys.has(chargeKey(item))
          )
        ) {
          throw new Error(
            "A selected service charge has already been invoiced."
          );
        }

        const invoice: Invoice = {
          id: `INV-${crypto.randomUUID()}`,
          hospitalId,
          patientId,
          items: selectedCharges.map((item) => ({
            ...item,
            id: `INV-ITEM-${crypto.randomUUID()}`,
          })),
          discount: paise(discount) / 100,
          taxRate,
          createdAt: new Date().toISOString(),
          dueDate,
          notes: notes.trim(),
          status: "Unpaid",
        };

        return {
          ...previous,
          invoices: [...previous.invoices, invoice],
        };
      });

      resetForm();
      setCreating(false);
      setNotice("Demonstration invoice created successfully.");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to create invoice."
      );
    }
  }

  function recordPayment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canManage || !paying) return;

    if (
      !Number.isFinite(amount) ||
      paise(amount) <= 0 ||
      !methods.includes(method)
    ) {
      setError("Enter a valid demonstration payment.");
      return;
    }

    try {
      updateHospitalServices((previous) => {
        const invoice = previous.invoices.find(
          (item) => item.id === paymentId
        );

        if (
          !invoice ||
          invoice.status === "Cancelled" ||
          invoice.status === "Paid"
        ) {
          throw new Error(
            "Invoice is not eligible for payment."
          );
        }

        const total = totals(
          invoice.items,
          invoice.discount,
          invoice.taxRate
        ).total;

        const paid = paidAmount(
          invoice.id,
          previous.payments
        );

        const paymentAmount = paise(amount);

        if (paymentAmount > total - paid) {
          throw new Error(
            "Payment cannot exceed the outstanding balance."
          );
        }

        const payment: Payment = {
          id: `PAY-${crypto.randomUUID()}`,
          invoiceId: invoice.id,
          amount: paymentAmount / 100,
          method,
          reference: `DEMO-${crypto.randomUUID()}`,
          paidAt: new Date().toISOString(),
        };

        return {
          ...previous,
          payments: [...previous.payments, payment],
          invoices: previous.invoices.map(
            (item): Invoice =>
              item.id === invoice.id
                ? {
                    ...item,
                    status:
                      paid + paymentAmount === total
                        ? "Paid"
                        : "Partially paid",
                  }
                : item
          ),
        };
      });

      setPaymentId("");
      setAmount(0);
      setNotice(
        "Simulated payment recorded. No real money was transferred."
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to record payment."
      );
    }
  }

  function printInvoice(invoice: Invoice) {
    if (!canRead) return;

    const popup = window.open(
      "",
      "_blank",
      "width=850,height=900"
    );

    if (!popup) {
      setError("Allow pop-ups to print the invoice.");
      return;
    }

    popup.opener = null;

    const doc = popup.document;
    doc.title = "MedCore HMS - Demo Invoice";

    const style = doc.createElement("style");

    style.textContent = `
      body {
        font: 14px Arial, sans-serif;
        color: #0f172a;
        padding: 32px;
      }
      h1 { color: #0f766e; }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      th, td {
        border: 1px solid #cbd5e1;
        padding: 10px;
        text-align: left;
      }
      th { background: #f1f5f9; }
      .warning {
        border: 2px solid #b45309;
        padding: 12px;
        font-weight: bold;
      }
      p { overflow-wrap: anywhere; }
    `;

    doc.head.appendChild(style);

    function add(
      tag: string,
      value: string,
      className = ""
    ) {
      const node = doc.createElement(tag);
      node.textContent = value;
      node.className = className;
      doc.body.appendChild(node);
    }

    const calculation = totals(
      invoice.items,
      invoice.discount,
      invoice.taxRate
    );

    const paid = paidAmount(invoice.id, payments);

    add("h1", "MedCore HMS");
    add("h2", "Hospital invoice and payment summary");

    add(
      "p",
      "DEMONSTRATION ONLY - NOT A VALID FINANCIAL DOCUMENT",
      "warning"
    );

    add("p", `Invoice: ${invoice.id}`);
    add("p", `Hospital: ${hospitalName(invoice.hospitalId)}`);
    add("p", `Patient: ${patientName(invoice.patientId)}`);
    add("p", `Created: ${invoice.createdAt.slice(0, 10)}`);
    add("p", `Due date: ${invoice.dueDate}`);
    add("p", `Status: ${invoice.status}`);

    const table = doc.createElement("table");

    function row(values: string[], header = false) {
      const tr = doc.createElement("tr");

      values.forEach((value) => {
        const cell = doc.createElement(
          header ? "th" : "td"
        );

        cell.textContent = value;
        tr.appendChild(cell);
      });

      table.appendChild(tr);
    }

    row([
      "Service",
      "Quantity",
      "Unit price",
      "Amount",
    ], true);

    invoice.items.forEach((item) =>
      row([
        item.description,
        String(item.quantity),
        currency.format(item.unitPrice),
        money(paise(item.unitPrice) * item.quantity),
      ])
    );

    doc.body.appendChild(table);

    add("p", `Subtotal: ${money(calculation.subtotal)}`);
    add("p", `Discount: ${money(calculation.discount)}`);
    add("p", `Demo tax: ${money(calculation.tax)}`);
    add("h3", `Total: ${money(calculation.total)}`);
    add("p", `Simulated paid amount: ${money(paid)}`);
    add("p", `Balance: ${money(calculation.total - paid)}`);

    if (invoice.notes) {
      add("p", `Notes: ${invoice.notes}`);
    }

    add("h3", "Simulated payment history");

    payments.filter(
      (item) => item.invoiceId === invoice.id
    ).forEach((item) =>
      add(
        "p",
        `${item.paidAt.slice(0, 10)} | ${item.method} | ${currency.format(item.amount)} | ${item.reference}`
      )
    );

    add(
      "p",
      "Fictional records only. No real payment has been processed."
    );

    popup.focus();
    popup.print();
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

  const activeInvoices = invoices.filter(
    (item) => item.status !== "Cancelled"
  );

  const billed = activeInvoices.reduce(
    (sum, item) =>
      sum + totals(
        item.items,
        item.discount,
        item.taxRate
      ).total,
    0
  );

  const received = activeInvoices.reduce(
    (sum, item) =>
      sum + paidAmount(item.id, payments),
    0
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700">
            Financial administration
          </p>
          <h1 className="text-2xl font-bold">
            Billing and payments
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage fictional service charges and invoices.
          </p>
        </div>

        {canManage && (
          <Button onClick={() => {
            resetForm();
            setCreating(true);
            setPaymentId("");
            setViewId("");
            setNotice("");
          }}>
            <Plus className="size-4" />
            Create invoice
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. No payment gateway,
        bank account or real financial transaction
        is connected.
        {!canManage && " Your role has read-only access."}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total invoices",
            value: String(activeInvoices.length),
            icon: Receipt,
          },
          {
            label: "Total billed",
            value: money(billed),
            icon: IndianRupee,
          },
          {
            label: "Simulated collections",
            value: money(received),
            icon: Wallet,
          },
          {
            label: "Outstanding balance",
            value: money(billed - received),
            icon: IndianRupee,
          },
        ].map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border bg-white p-5 shadow-sm"
          >
            <div className="flex justify-between gap-3">
              <p className="text-sm text-slate-600">
                {label}
              </p>
              <Icon className="size-5 text-teal-700" />
            </div>
            <p className="mt-3 break-words text-2xl font-bold">
              {value}
            </p>
          </article>
        ))}
      </div>

      {notice && (
        <p role="status" className="rounded-lg bg-teal-50 p-4 text-sm text-teal-800">
          {notice}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {creating && canManage && (
        <form
          onSubmit={createInvoice}
          className="space-y-5 rounded-xl border bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            Create hospital invoice
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span>Hospital</span>
              <Select
                required
                value={hospitalId}
                onChange={(event) => {
                  setHospitalId(event.target.value);
                  setPatientId("");
                  setSelectedKeys([]);
                }}
              >
                <option value="">Select hospital</option>
                {activeHospitals.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Patient</span>
              <Select
                required
                value={patientId}
                onChange={(event) => {
                  setPatientId(event.target.value);
                  setSelectedKeys([]);
                }}
              >
                <option value="">Select patient</option>
                {eligiblePatients.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          <section className="space-y-3">
            <h3 className="font-semibold">
              Available unbilled services
            </h3>

            {charges.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No eligible unbilled services.
                Complete a consultation, approve a lab
                result or dispense a prescription first.
              </p>
            )}

            {charges.map((item) => {
              const key = chargeKey(item);

              return (
                <label
                  key={key}
                  className="flex flex-wrap items-center gap-3 rounded-lg border p-4 text-sm"
                >
                  <Checkbox
                    checked={selectedKeys.includes(key)}
                    onChange={(event) =>
                      setSelectedKeys((previous) =>
                        event.target.checked
                          ? [...previous, key]
                          : previous.filter(
                              (value) => value !== key
                            )
                      )
                    }
                  />

                  <span className="flex-1">
                    <span className="block font-medium">
                      {item.description}
                    </span>
                    <span className="text-slate-500">
                      {item.category} | Qty: {item.quantity}
                    </span>
                  </span>

                  <span className="font-semibold">
                    {money(paise(item.unitPrice) * item.quantity)}
                  </span>
                </label>
              );
            })}
          </section>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-2 text-sm font-medium">
              <span>Discount (INR)</span>
              <Input
                required
                type="number"
                min={0}
                step="0.01"
                value={Number.isFinite(discount) ? discount : ""}
                onChange={(event) =>
                  setDiscount(event.target.valueAsNumber)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Demo tax rate (%)</span>
              <Input
                required
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={Number.isFinite(taxRate) ? taxRate : ""}
                onChange={(event) =>
                  setTaxRate(event.target.valueAsNumber)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Due date</span>
              <Input
                required
                type="date"
                value={dueDate}
                onChange={(event) =>
                  setDueDate(event.target.value)
                }
              />
            </label>
          </div>

          <label className="block space-y-2 text-sm font-medium">
            <span>Invoice notes</span>
            <Textarea
              maxLength={1000}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
            />
          </label>

          <div className="space-y-2 rounded-lg bg-teal-50 p-4 text-sm">
            <p>Subtotal: {money(preview.subtotal)}</p>
            <p>Discount: {money(preview.discount)}</p>
            <p>Demo tax: {money(preview.tax)}</p>
            <p className="border-t border-teal-200 pt-3 text-xl font-bold">
              Total: {money(preview.total)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Save invoice
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setCreating(false);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {paying && canManage && (
        <form
          onSubmit={recordPayment}
          className="space-y-4 rounded-xl border bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            Record simulated payment
          </h2>

          <p className="text-sm text-slate-600">
            Patient: {patientName(paying.patientId)}
          </p>

          <p className="font-semibold">
            Outstanding: {money(
              totals(
                paying.items,
                paying.discount,
                paying.taxRate
              ).total -
              paidAmount(paying.id, payments)
            )}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span>Payment amount (INR)</span>
              <Input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={Number.isFinite(amount) ? amount : ""}
                onChange={(event) =>
                  setAmount(event.target.valueAsNumber)
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Simulated payment method</span>
              <Select
                value={method}
                onChange={(event) =>
                  setMethod(
                    event.target.value as Payment["method"]
                  )
                }
              >
                {methods.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            No real money will be transferred.
            Do not enter card or bank details.
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit">
              Confirm simulated payment
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setPaymentId("");
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {viewed && (
        <section className="space-y-4 rounded-xl border bg-white p-5">
          <div className="flex flex-wrap justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Invoice details
            </h2>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => printInvoice(viewed)}
              >
                <Printer className="size-4" />
                Print invoice
              </Button>

              <Button
                variant="outline"
                onClick={() => setViewId("")}
              >
                Close
              </Button>
            </div>
          </div>

          <p className="text-sm">
            Patient: {patientName(viewed.patientId)}
          </p>

          <p className="text-sm">
            Hospital: {hospitalName(viewed.hospitalId)}
          </p>

          <p className="text-sm">
            Due date: {viewed.dueDate}
          </p>

          {viewed.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap justify-between gap-3 border-b pb-3 text-sm"
            >
              <span>
                {item.description} x {item.quantity}
              </span>
              <span>
                {money(paise(item.unitPrice) * item.quantity)}
              </span>
            </div>
          ))}

          <div className="space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
            <p>Discount: {currency.format(viewed.discount)}</p>
            <p>Demo tax rate: {viewed.taxRate}%</p>
            <p className="font-semibold">
              Total: {money(totals(
                viewed.items,
                viewed.discount,
                viewed.taxRate
              ).total)}
            </p>
            <p>
              Paid: {money(paidAmount(viewed.id, payments))}
            </p>
            <p className="font-semibold">
              Balance: {money(
                totals(
                  viewed.items,
                  viewed.discount,
                  viewed.taxRate
                ).total -
                paidAmount(viewed.id, payments)
              )}
            </p>
          </div>

          <h3 className="font-semibold">
            Payment history
          </h3>

          {payments.filter(
            (item) => item.invoiceId === viewed.id
          ).map((item) => (
            <div
              key={item.id}
              className="rounded-lg border p-3 text-sm"
            >
              <p className="font-medium">
                {currency.format(item.amount)} - {item.method}
              </p>
              <p className="break-all text-slate-500">
                {item.reference}
              </p>
              <p className="text-slate-500">
                {item.paidAt.slice(0, 10)}
              </p>
            </div>
          ))}

          {!payments.some(
            (item) => item.invoiceId === viewed.id
          ) && (
            <p className="text-sm text-slate-500">
              No simulated payments recorded.
            </p>
          )}
        </section>
      )}

      <section className="rounded-xl border bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            Invoice directory
          </h2>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />

              <Input
                aria-label="Search invoices"
                className="pl-9"
                placeholder="Search patient or invoice..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <Select
              aria-label="Filter invoice status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>
              {[
                "Unpaid",
                "Partially paid",
                "Paid",
                "Cancelled",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {invoices.length} invoices
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Hospital",
                  "Total",
                  "Paid",
                  "Balance",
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
                const total = totals(
                  item.items,
                  item.discount,
                  item.taxRate
                ).total;

                const paid = paidAmount(item.id, payments);

                return (
                  <tr key={item.id}>
                    <td className="p-4 font-medium">
                      {patientName(item.patientId)}
                    </td>

                    <td className="p-4">
                      {hospitalName(item.hospitalId)}
                    </td>

                    <td className="p-4">{money(total)}</td>
                    <td className="p-4">{money(paid)}</td>
                    <td className="p-4">{money(total - paid)}</td>

                    <td className="p-4">
                      <Badge variant={
                        item.status === "Paid"
                          ? "success"
                          : item.status === "Partially paid"
                            ? "warning"
                            : "default"
                      }>
                        {item.status}
                      </Badge>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setCreating(false);
                            setPaymentId("");
                            setError("");
                            setViewId(item.id);
                          }}
                        >
                          View
                        </Button>

                        {canManage &&
                          item.status !== "Cancelled" &&
                          total > paid && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setCreating(false);
                                setViewId("");
                                setError("");
                                setNotice("");
                                setPaymentId(item.id);
                                setAmount((total - paid) / 100);
                                setMethod("Demo cash");
                              }}
                            >
                              Record payment
                            </Button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-slate-500"
                  >
                    No invoices found.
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
