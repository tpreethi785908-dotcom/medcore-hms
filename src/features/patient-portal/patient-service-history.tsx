"use client";

import { Pill, FlaskConical, Receipt } from "lucide-react";
import { useClinicalData } from "@/hooks/use-clinical-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useHospitalServicesData } from "@/hooks/use-hospital-services-data";

interface PatientServiceHistoryProps {
  patientId: string;
  hospitalId: string;
}

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function money(paise: number) {
  return currency.format(paise / 100);
}

function formatDate(value: string) {
  if (!value) return "Not recorded";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  );

  return Number.isNaN(date.getTime())
    ? "Not recorded"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export function PatientServiceHistory({
  patientId,
  hospitalId,
}: PatientServiceHistoryProps) {
  const [doctors] = useClinicalData("doctors");
  const [prescriptions] = useConsultationData("prescriptions");
  const [labOrders] = useHospitalServicesData("labOrders");
  const [invoices] = useHospitalServicesData("invoices");
  const [payments] = useHospitalServicesData("payments");

  const patientPrescriptions = prescriptions
    .filter(
      (item) =>
        item.patientId === patientId &&
        item.hospitalId === hospitalId &&
        item.status === "Issued"
    )
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  const patientLabResults = labOrders
    .filter(
      (item) =>
        item.patientId === patientId &&
        item.hospitalId === hospitalId &&
        item.status === "APPROVED"
    )
    .sort((a, b) => b.approvedAt.localeCompare(a.approvedAt));

  const patientInvoices = invoices
    .filter(
      (item) =>
        item.patientId === patientId &&
        item.hospitalId === hospitalId &&
        item.status !== "Cancelled"
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function doctorName(id: string) {
    return doctors.find(
      (doctor) =>
        doctor.id === id &&
        doctor.hospitalId === hospitalId
    )?.name ?? "Doctor not available";
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3">
            <Pill className="size-6 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              My prescriptions
            </h2>
            <p className="text-sm text-slate-500">
              {patientPrescriptions.length} issued prescription(s)
            </p>
          </div>
        </div>

        {patientPrescriptions.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No issued prescriptions available.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {patientPrescriptions.map((prescription) => (
              <details
                key={prescription.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <summary className="cursor-pointer font-semibold text-teal-800">
                  {formatDate(prescription.issuedAt)}
                  {" - "}
                  {doctorName(prescription.doctorId)}
                </summary>

                <div className="mt-4 space-y-3">
                  {prescription.items.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-lg bg-slate-50 p-4"
                    >
                      <h3 className="font-semibold">
                        {item.medicine}
                      </h3>

                      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="text-slate-500">Dosage</dt>
                          <dd>{item.dosage}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Frequency</dt>
                          <dd>{item.frequency}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Duration</dt>
                          <dd>{item.duration}</dd>
                        </div>
                      </dl>

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-600">
                        {item.instructions || "No instructions recorded"}
                      </p>
                    </article>
                  ))}
                </div>

                {prescription.notes && (
                  <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-600">
                    {prescription.notes}
                  </p>
                )}

                <p className="mt-4 text-xs text-amber-700">
                  Fictional prescription. Not valid for medication use.
                </p>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3">
            <FlaskConical className="size-6 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              My laboratory results
            </h2>
            <p className="text-sm text-slate-500">
              {patientLabResults.length} approved result(s)
            </p>
          </div>
        </div>

        {patientLabResults.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No approved laboratory results available.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {patientLabResults.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{item.testName}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Approved on {formatDate(item.approvedAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                    Approved
                  </span>
                </div>

                <div className="mt-4 rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Laboratory result
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                    {item.result || "Not recorded"}
                  </p>
                </div>

                <p className="mt-4 text-xs text-amber-700">
                  Fictional laboratory result. Not for clinical use.
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3">
            <Receipt className="size-6 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              My bills and payments
            </h2>
            <p className="text-sm text-slate-500">
              {patientInvoices.length} invoice(s)
            </p>
          </div>
        </div>

        {patientInvoices.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            No invoices available.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {patientInvoices.map((invoice) => {
              const subtotal = invoice.items.reduce(
                (sum, item) =>
                  sum + Math.round(item.unitPrice * 100) * item.quantity,
                0
              );

              const discounted = Math.max(
                0,
                subtotal - Math.round(invoice.discount * 100)
              );

              const tax = Math.round(
                discounted * invoice.taxRate / 100
              );

              const total = discounted + tax;

              const invoicePayments = payments.filter(
                (payment) => payment.invoiceId === invoice.id
              );

              const paid = invoicePayments.reduce(
                (sum, payment) =>
                  sum + Math.round(payment.amount * 100),
                0
              );

              const balance = Math.max(0, total - paid);

              return (
                <details
                  key={invoice.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <summary className="cursor-pointer font-semibold text-teal-800">
                    {formatDate(invoice.createdAt)}
                    {" - "}
                    {money(total)}
                    {" - "}
                    {invoice.status}
                  </summary>

                  <p className="mt-3 break-all text-xs text-slate-500">
                    Reference: {invoice.id}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Due date: {formatDate(invoice.dueDate)}
                  </p>

                  <div className="mt-4 divide-y divide-slate-200">
                    {invoice.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium">
                            {item.description}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.category} - Qty {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold">
                          {money(
                            Math.round(item.unitPrice * 100) *
                            item.quantity
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                    {[
                      ["Subtotal", subtotal],
                      ["Discount", Math.round(invoice.discount * 100)],
                      ["Tax", tax],
                      ["Total", total],
                      ["Paid", paid],
                      ["Outstanding", balance],
                    ].map(([label, value]) => (
                      <div
                        key={String(label)}
                        className="flex justify-between gap-3"
                      >
                        <dt>{label}</dt>
                        <dd className="font-semibold">
                          {money(Number(value))}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <h3 className="mt-5 font-semibold">
                    Payment history
                  </h3>

                  {invoicePayments.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      No payments recorded.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {invoicePayments.map((payment) => (
                        <div
                          key={payment.id}
                          className="flex flex-wrap justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm"
                        >
                          <div>
                            <p>{payment.method}</p>
                            <p className="text-xs text-slate-500">
                              {formatDate(payment.paidAt)}
                            </p>
                          </div>
                          <p className="font-semibold text-green-700">
                            {money(Math.round(payment.amount * 100))}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="mt-4 text-xs text-amber-700">
                    Simulated financial information.
                    Not a valid financial document.
                  </p>
                </details>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
