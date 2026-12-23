"use client";

import { useState, type FormEvent } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Plus,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useConsultationData } from "@/hooks/use-consultation-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type {
  Appointment,
  AppointmentStatus,
  AppointmentType,
} from "@/types/consultation";

const statuses: AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const types: AppointmentType[] = [
  "New consultation",
  "Follow-up",
  "Routine checkup",
];

function localDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number) {
  return [
    String(Math.floor(minutes / 60)).padStart(2, "0"),
    String(minutes % 60).padStart(2, "0"),
  ].join(":");
}

function getWeekday(date: string) {
  const value = new Date(`${date}T12:00:00`);

  if (Number.isNaN(value.getTime())) {
    return "";
  }

  return value.toLocaleDateString("en-US", {
    weekday: "long",
  });
}

function emptyAppointment(): Appointment {
  return {
    id: "",
    hospitalId: "",
    patientId: "",
    doctorId: "",
    availabilityId: "",
    date: localDate(),
    startTime: "",
    endTime: "",
    type: "New consultation",
    reason: "",
    status: "PENDING",
    createdAt: "",
  };
}

export function AppointmentManagement() {
  const session = useDemoSession();

  const [appointments, setAppointments] =
    useConsultationData("appointments");

  const [patients] = useClinicalData("patients");
  const [doctors] = useClinicalData("doctors");
  const [availability] = useClinicalData("doctorAvailability");
  const [hospitals] = useAdministrationData("hospitals");
  const [departments] = useAdministrationData("departments");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [hospitalFilter, setHospitalFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const [draft, setDraft] = useState<Appointment | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const role = session?.role;

  const canBook =
    role === "HOSPITAL_ADMIN" ||
    role === "RECEPTIONIST";

  const canConsult =
    role === "HOSPITAL_ADMIN" ||
    role === "DOCTOR";

  const canRead =
    canBook || canConsult || role === "NURSE";

  const patientName = (id: string) =>
    patients.find((item) => item.id === id)?.name ??
    "Unavailable patient";

  const doctorName = (id: string) =>
    doctors.find((item) => item.id === id)?.name ??
    "Unavailable doctor";

  const hospitalName = (id: string) =>
    hospitals.find((item) => item.id === id)?.name ??
    "Unavailable hospital";

  const eligiblePatients = patients.filter(
    (patient) =>
      patient.status === "Active" &&
      patient.hospitalId === draft?.hospitalId
  );

  const eligibleDoctors = doctors.filter(
    (doctor) =>
      doctor.status === "Active" &&
      doctor.hospitalId === draft?.hospitalId &&
      departments.some(
        (department) =>
          department.id === doctor.departmentId &&
          department.hospitalId === doctor.hospitalId &&
          department.status === "Active"
      )
  );

  const slots: {
    availabilityId: string;
    startTime: string;
    endTime: string;
  }[] = [];

  if (draft?.doctorId && draft.date) {
    for (const schedule of availability) {
      if (
        !schedule.active ||
        schedule.doctorId !== draft.doctorId ||
        schedule.day !== getWeekday(draft.date)
      ) {
        continue;
      }

      const start = toMinutes(schedule.startTime);
      const end = toMinutes(schedule.endTime);
      const duration = schedule.slotMinutes;

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isInteger(duration) ||
        duration <= 0 ||
        start < 0 ||
        end > 1440 ||
        end <= start
      ) {
        continue;
      }

      for (
        let minute = start;
        minute + duration <= end;
        minute += duration
      ) {
        const startTime = toTime(minute);
        const endTime = toTime(minute + duration);

        const occupied = appointments.some(
          (item) =>
            item.date === draft.date &&
            item.status !== "CANCELLED" &&
            (
              item.doctorId === draft.doctorId ||
              item.patientId === draft.patientId
            ) &&
            minute < toMinutes(item.endTime) &&
            minute + duration > toMinutes(item.startTime)
        );

        const isPast =
          new Date(
            `${draft.date}T${startTime}:00`
          ).getTime() <= Date.now();

        if (!occupied && !isPast) {
          slots.push({
            availabilityId: schedule.id,
            startTime,
            endTime,
          });
        }
      }
    }
  }

  const filtered = appointments
    .filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        item.id,
        patientName(item.patientId),
        doctorName(item.doctorId),
        hospitalName(item.hospitalId),
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      return (
        matchesSearch &&
        (statusFilter === "all" ||
          item.status === statusFilter) &&
        (hospitalFilter === "all" ||
          item.hospitalId === hospitalFilter) &&
        (!dateFilter || item.date === dateFilter)
      );
    })
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(
        `${b.date} ${b.startTime}`
      )
    );

  function saveAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!canBook || !draft) {
      return;
    }

    if (
      !hospitals.some(
        (item) =>
          item.id === draft.hospitalId &&
          item.status === "Active"
      ) ||
      !eligiblePatients.some(
        (item) => item.id === draft.patientId
      ) ||
      !eligibleDoctors.some(
        (item) => item.id === draft.doctorId
      )
    ) {
      setError("Select an active hospital, patient and doctor.");
      return;
    }

    if (
      !draft.date ||
      draft.date < localDate() ||
      !types.includes(draft.type) ||
      draft.reason.trim().length < 3
    ) {
      setError("Enter a valid date, consultation type and reason.");
      return;
    }

    const selectedSlot = slots.find(
      (slot) =>
        slot.availabilityId === draft.availabilityId &&
        slot.startTime === draft.startTime &&
        slot.endTime === draft.endTime
    );

    if (!selectedSlot) {
      setError("Select an available consultation slot.");
      return;
    }

    const appointment: Appointment = {
      ...draft,
      id: `APT-${crypto.randomUUID()}`,
      reason: draft.reason.trim(),
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };

    const bookingStart = toMinutes(appointment.startTime);
    const bookingEnd = toMinutes(appointment.endTime);

    const schedule = availability.find(
      (item) =>
        item.id === appointment.availabilityId &&
        item.doctorId === appointment.doctorId &&
        item.active &&
        item.day === getWeekday(appointment.date)
    );

    if (
      !schedule ||
      !Number.isFinite(bookingStart) ||
      !Number.isFinite(bookingEnd) ||
      !Number.isInteger(schedule.slotMinutes) ||
      schedule.slotMinutes <= 0 ||
      bookingStart < toMinutes(schedule.startTime) ||
      bookingEnd > toMinutes(schedule.endTime) ||
      bookingEnd - bookingStart !== schedule.slotMinutes ||
      (bookingStart - toMinutes(schedule.startTime)) %
        schedule.slotMinutes !== 0
    ) {
      setError("The selected consultation slot is no longer valid.");
      return;
    }

    const appointmentTime = new Date(
      `${appointment.date}T${appointment.startTime}:00`
    ).getTime();

    if (
      !Number.isFinite(appointmentTime) ||
      appointmentTime <= Date.now()
    ) {
      setError("Past consultation slots cannot be booked.");
      return;
    }

    let bookingError = "";

    setAppointments((previous) => {
      if (
        previous.some(
          (item) => item.id === appointment.id
        )
      ) {
        bookingError = "Duplicate appointment identifier.";
        return previous;
      }

      const conflicts = previous.filter(
        (item) =>
          item.date === appointment.date &&
          item.status !== "CANCELLED" &&
          bookingStart < toMinutes(item.endTime) &&
          bookingEnd > toMinutes(item.startTime)
      );

      if (
        conflicts.some(
          (item) => item.doctorId === appointment.doctorId
        )
      ) {
        bookingError =
          "The doctor already has an overlapping appointment.";
        return previous;
      }

      if (
        conflicts.some(
          (item) => item.patientId === appointment.patientId
        )
      ) {
        bookingError =
          "The patient already has an overlapping appointment.";
        return previous;
      }

      return [...previous, appointment];
    });

    if (bookingError) {
      setError(bookingError);
      return;
    }

    setDraft(null);
    setNotice("Appointment booked successfully.");
  }

  function updateStatus(
    appointment: Appointment,
    next: AppointmentStatus
  ) {
    const allowed =
      (canBook &&
        appointment.status === "PENDING" &&
        next === "CONFIRMED") ||
      (canBook &&
        ["PENDING", "CONFIRMED"].includes(appointment.status) &&
        next === "CANCELLED") ||
      (canConsult &&
        appointment.status === "CONFIRMED" &&
        next === "IN_PROGRESS") ||
      (canConsult &&
        appointment.status === "IN_PROGRESS" &&
        next === "COMPLETED");

    if (!allowed) {
      return;
    }

    if (
      next === "CANCELLED" &&
      !window.confirm("Cancel this fictional appointment?")
    ) {
      return;
    }

    setAppointments((previous) =>
      previous.map((item) =>
        item.id === appointment.id &&
        item.status === appointment.status
          ? { ...item, status: next }
          : item
      )
    );

    setNotice("Appointment status updated.");
  }

  if (!session || !canRead) {
    return (
      <section className="rounded-xl border bg-white p-8">
        <h1 className="text-xl font-semibold">
          {session ? "Access restricted" : "Demo sign-in required"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select an authorized demonstration role.
        </p>
      </section>
    );
  }

  const metrics = [
    {
      label: "Total appointments",
      value: appointments.length,
      icon: CalendarDays,
    },
    {
      label: "Pending",
      value: appointments.filter(
        (item) => item.status === "PENDING"
      ).length,
      icon: Clock,
    },
    {
      label: "Confirmed",
      value: appointments.filter(
        (item) => item.status === "CONFIRMED"
      ).length,
      icon: CalendarDays,
    },
    {
      label: "Completed",
      value: appointments.filter(
        (item) => item.status === "COMPLETED"
      ).length,
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700">
            Patient services
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Appointment management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Coordinate fictional consultations and patient visits.
          </p>
        </div>

        {canBook && (
          <Button
            onClick={() => {
              setDraft(emptyAppointment());
              setError("");
              setNotice("");
            }}
          >
            <Plus className="size-4" />
            Book appointment
          </Button>
        )}
      </header>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. Appointment records are stored locally
        when browser storage is available. This is not a real
        hospital booking service.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex justify-between gap-3">
              <p className="text-sm text-slate-600">{label}</p>
              <Icon className="size-5 text-teal-700" />
            </div>
            <p className="mt-3 text-2xl font-bold">{value}</p>
          </article>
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

      {draft && canBook && (
        <form
          onSubmit={saveAppointment}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-lg font-semibold">
            Book appointment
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
                    patientId: "",
                    doctorId: "",
                    availabilityId: "",
                    startTime: "",
                    endTime: "",
                  })
                }
              >
                <option value="">Select hospital</option>
                {hospitals
                  .filter((item) => item.status === "Active")
                  .map((item) => (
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
                value={draft.patientId}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    patientId: event.target.value,
                    availabilityId: "",
                    startTime: "",
                    endTime: "",
                  })
                }
              >
                <option value="">Select patient</option>
                {eligiblePatients.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Doctor</span>
              <Select
                required
                value={draft.doctorId}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    doctorId: event.target.value,
                    availabilityId: "",
                    startTime: "",
                    endTime: "",
                  })
                }
              >
                <option value="">Select doctor</option>
                {eligibleDoctors.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.specialization}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Appointment date</span>
              <Input
                required
                type="date"
                min={localDate()}
                value={draft.date}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    date: event.target.value,
                    availabilityId: "",
                    startTime: "",
                    endTime: "",
                  })
                }
              />
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Consultation slot</span>
              <Select
                required
                value={
                  draft.startTime
                    ? `${draft.availabilityId}|${draft.startTime}`
                    : ""
                }
                onChange={(event) => {
                  const slot = slots.find(
                    (item) =>
                      `${item.availabilityId}|${item.startTime}` ===
                      event.target.value
                  );

                  setDraft({
                    ...draft,
                    availabilityId: slot?.availabilityId ?? "",
                    startTime: slot?.startTime ?? "",
                    endTime: slot?.endTime ?? "",
                  });
                }}
              >
                <option value="">Select available slot</option>
                {slots.map((slot) => (
                  <option
                    key={`${slot.availabilityId}|${slot.startTime}`}
                    value={`${slot.availabilityId}|${slot.startTime}`}
                  >
                    {slot.startTime} - {slot.endTime}
                  </option>
                ))}
              </Select>

              <span className="block text-xs text-slate-500">
                {slots.length} available demonstration slots
              </span>
            </label>

            <label className="space-y-2 text-sm font-medium">
              <span>Appointment type</span>
              <Select
                value={draft.type}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    type: event.target.value as AppointmentType,
                  })
                }
              >
                {types.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </Select>
            </label>
          </div>

          <label className="block space-y-2 text-sm font-medium">
            <span>Reason for visit</span>
            <Textarea
              required
              maxLength={500}
              value={draft.reason}
              placeholder="Enter a fictional consultation reason"
              onChange={(event) =>
                setDraft({
                  ...draft,
                  reason: event.target.value,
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
            <Button type="submit">Save appointment</Button>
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
          <div>
            <h2 className="text-lg font-semibold">
              Appointment directory
            </h2>
            <p className="text-sm text-slate-500">
              Showing {filtered.length} of {appointments.length} appointments
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />
              <Input
                aria-label="Search appointments"
                className="pl-9"
                placeholder="Search appointments..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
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
              aria-label="Filter appointment status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </Select>

            <Input
              aria-label="Filter appointment date"
              type="date"
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Patient",
                  "Doctor",
                  "Hospital",
                  "Date and time",
                  "Type",
                  "Status",
                  "Actions",
                ].map((item) => (
                  <th key={item} scope="col" className="p-4">
                    {item}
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
                    {doctorName(item.doctorId)}
                  </td>
                  <td className="p-4">
                    {hospitalName(item.hospitalId)}
                  </td>
                  <td className="p-4">
                    <div>{item.date}</div>
                    <div className="text-xs text-slate-500">
                      {item.startTime} - {item.endTime}
                    </div>
                  </td>
                  <td className="p-4">{item.type}</td>
                  <td className="p-4">
                    <Badge>
                      {item.status.replaceAll("_", " ")}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {canBook && item.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus(item, "CONFIRMED")
                          }
                        >
                          Confirm
                        </Button>
                      )}

                      {canConsult && item.status === "CONFIRMED" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus(item, "IN_PROGRESS")
                          }
                        >
                          Start
                        </Button>
                      )}

                      {canConsult && item.status === "IN_PROGRESS" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus(item, "COMPLETED")
                          }
                        >
                          Complete
                        </Button>
                      )}

                      {canBook &&
                        ["PENDING", "CONFIRMED"].includes(item.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateStatus(item, "CANCELLED")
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
                    No appointments found.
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
