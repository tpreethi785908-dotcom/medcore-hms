"use client";

import { useState, type FormEvent } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  Pencil,
  CalendarCheck,
} from "lucide-react";

import { useClinicalData } from "@/hooks/use-clinical-data";
import { useAdministrationData } from "@/hooks/use-administration-data";
import { useDemoSession } from "@/hooks/use-demo-session";

import type {
  DoctorAvailability,
  Weekday,
} from "@/types/clinical";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const weekdays: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const durations = [10, 15, 20, 30, 45, 60];

const emptySchedule: DoctorAvailability = {
  id: "",
  doctorId: "",
  day: "Monday",
  startTime: "09:00",
  endTime: "12:00",
  slotMinutes: 30,
  active: true,
};

function toMinutes(time: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return NaN;
  }

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

function slotCount(schedule: DoctorAvailability): number {
  const start = toMinutes(schedule.startTime);
  const end = toMinutes(schedule.endTime);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    !durations.includes(schedule.slotMinutes)
  ) {
    return 0;
  }

  return Math.floor(
    (end - start) / schedule.slotMinutes
  );
}

export function DoctorAvailabilityManagement() {
  const [schedules, setSchedules] =
    useClinicalData("doctorAvailability");

  const [doctors] = useClinicalData("doctors");
  const [hospitals] = useAdministrationData("hospitals");
  const [departments] = useAdministrationData("departments");

  const session = useDemoSession();

  const canManage = session?.role === "HOSPITAL_ADMIN";

  const canRead =
    canManage ||
    session?.role === "RECEPTIONIST";

  const [doctorFilter, setDoctorFilter] = useState("all");
  const [dayFilter, setDayFilter] = useState("all");

  const [form, setForm] =
    useState<DoctorAvailability | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function isDoctorOperational(doctorId: string): boolean {
    const doctor = doctors.find(
      (item) => item.id === doctorId
    );

    if (!doctor || doctor.status !== "Active") {
      return false;
    }

    return (
      hospitals.some(
        (hospital) =>
          hospital.id === doctor.hospitalId &&
          hospital.status === "Active"
      ) &&
      departments.some(
        (department) =>
          department.id === doctor.departmentId &&
          department.hospitalId === doctor.hospitalId &&
          department.status === "Active"
      )
    );
  }

  const activeSchedules = schedules.filter(
    (schedule) =>
      schedule.active &&
      isDoctorOperational(schedule.doctorId)
  );

  const weeklySlots = activeSchedules.reduce(
    (total, schedule) => total + slotCount(schedule),
    0
  );

  const filtered = schedules
    .filter(
      (schedule) =>
        (
          doctorFilter === "all" ||
          schedule.doctorId === doctorFilter
        ) &&
        (
          dayFilter === "all" ||
          schedule.day === dayFilter
        )
    )
    .sort(
      (a, b) =>
        weekdays.indexOf(a.day) -
          weekdays.indexOf(b.day) ||
        a.startTime.localeCompare(b.startTime)
    );

  function openForm(schedule?: DoctorAvailability) {
    if (!canManage) return;

    setError("");
    setNotice("");

    setForm(
      schedule
        ? { ...schedule }
        : { ...emptySchedule }
    );
  }

  function updateForm<K extends keyof DoctorAvailability>(
    key: K,
    value: DoctorAvailability[K]
  ) {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  }

  function saveSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form || !canManage) return;

    setError("");

    if (!doctors.some((doctor) => doctor.id === form.doctorId)) {
      setError("Select a valid doctor.");
      return;
    }

    if (form.active && !isDoctorOperational(form.doctorId)) {
      setError(
        "Active schedules require an active doctor, hospital and department."
      );
      return;
    }

    if (!weekdays.includes(form.day)) {
      setError("Select a valid weekday.");
      return;
    }

    const start = toMinutes(form.startTime);
    const end = toMinutes(form.endTime);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      end <= start
    ) {
      setError("End time must be later than start time.");
      return;
    }

    if (!durations.includes(form.slotMinutes)) {
      setError("Select a valid consultation duration.");
      return;
    }

    if (
      end - start < form.slotMinutes ||
      (end - start) % form.slotMinutes !== 0
    ) {
      setError(
        "The schedule must contain complete consultation slots."
      );
      return;
    }

    const overlaps = schedules.some((schedule) => {
      if (
        schedule.id === form.id ||
        schedule.doctorId !== form.doctorId ||
        schedule.day !== form.day ||
        !schedule.active ||
        !form.active
      ) {
        return false;
      }

      return (
        start < toMinutes(schedule.endTime) &&
        end > toMinutes(schedule.startTime)
      );
    });

    if (overlaps) {
      setError(
        "This schedule overlaps an existing active schedule."
      );
      return;
    }

    const editing = Boolean(form.id);

    const saved: DoctorAvailability = {
      ...form,
      id: form.id || `AVL-${crypto.randomUUID()}`,
    };

    setSchedules((previous) =>
      editing
        ? previous.map((item) =>
            item.id === saved.id ? saved : item
          )
        : [...previous, saved]
    );

    setNotice(
      editing
        ? "Availability updated successfully."
        : "Availability added successfully."
    );

    setForm(null);
  }

  if (!canRead) return null;

  const metrics = [
    {
      label: "Total schedules",
      value: schedules.length,
      icon: CalendarDays,
    },
    {
      label: "Operational schedules",
      value: activeSchedules.length,
      icon: CalendarCheck,
    },
    {
      label: "Weekly consultation slots",
      value: weeklySlots,
      icon: Clock,
    },
  ];

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Doctor availability
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Manage recurring weekly consultation schedules.
          </p>
        </div>

        {canManage && (
          <Button onClick={() => openForm()}>
            <Plus className="size-4" />
            Add schedule
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-slate-600">
                {metric.label}
              </p>

              <metric.icon className="size-5 text-teal-700" />
            </div>

            <p className="mt-3 text-2xl font-bold">
              {metric.value}
            </p>
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-500">
        Weekly slots represent theoretical consultation
        capacity, not confirmed appointment availability.
        All schedules are fictional.
      </p>

      {notice && (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-4 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      {canManage && form && (
        <form
          onSubmit={saveSchedule}
          className="grid gap-4 rounded-xl border border-slate-200 p-4 md:grid-cols-2"
        >
          <h3 className="font-bold md:col-span-2">
            {form.id ? "Edit schedule" : "Add schedule"}
          </h3>

          <label className="space-y-2 text-sm font-medium">
            Doctor
            <Select
              required
              value={form.doctorId}
              onChange={(event) =>
                updateForm("doctorId", event.target.value)
              }
            >
              <option value="">Select doctor</option>

              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialization}
                  {!isDoctorOperational(doctor.id)
                    ? " (Unavailable)"
                    : ""}
                </option>
              ))}
            </Select>
          </label>

          <label className="space-y-2 text-sm font-medium">
            Weekday
            <Select
              value={form.day}
              onChange={(event) =>
                updateForm(
                  "day",
                  event.target.value as Weekday
                )
              }
            >
              {weekdays.map((day) => (
                <option key={day}>{day}</option>
              ))}
            </Select>
          </label>

          <label className="space-y-2 text-sm font-medium">
            Start time
            <Input
              required
              type="time"
              value={form.startTime}
              onChange={(event) =>
                updateForm("startTime", event.target.value)
              }
            />
          </label>

          <label className="space-y-2 text-sm font-medium">
            End time
            <Input
              required
              type="time"
              value={form.endTime}
              onChange={(event) =>
                updateForm("endTime", event.target.value)
              }
            />
          </label>

          <label className="space-y-2 text-sm font-medium">
            Consultation duration
            <Select
              value={form.slotMinutes}
              onChange={(event) =>
                updateForm(
                  "slotMinutes",
                  Number(event.target.value)
                )
              }
            >
              {durations.map((duration) => (
                <option key={duration} value={duration}>
                  {duration} minutes
                </option>
              ))}
            </Select>
          </label>

          <label className="space-y-2 text-sm font-medium">
            Schedule status
            <Select
              value={form.active ? "active" : "inactive"}
              onChange={(event) =>
                updateForm(
                  "active",
                  event.target.value === "active"
                )
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </label>

          <p className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800 md:col-span-2">
            Estimated slots: {slotCount(form)}
          </p>

          {error && (
            <p
              role="alert"
              className="text-sm text-red-700 md:col-span-2"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <Button type="submit">
              Save schedule
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setForm(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          aria-label="Filter schedules by doctor"
          value={doctorFilter}
          onChange={(event) =>
            setDoctorFilter(event.target.value)
          }
        >
          <option value="all">All doctors</option>

          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter schedules by weekday"
          value={dayFilter}
          onChange={(event) =>
            setDayFilter(event.target.value)
          }
        >
          <option value="all">All weekdays</option>

          {weekdays.map((day) => (
            <option key={day}>{day}</option>
          ))}
        </Select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {[
                "Doctor",
                "Weekday",
                "Consultation time",
                "Duration",
                "Slots",
                "Status",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 font-semibold"
                >
                  {heading}
                </th>
              ))}

              {canManage && (
                <th scope="col" className="px-4 py-3">
                  Action
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filtered.map((schedule) => {
              const operational =
                schedule.active &&
                isDoctorOperational(schedule.doctorId);

              return (
                <tr key={schedule.id}>
                  <td className="px-4 py-4 font-medium">
                    {doctors.find(
                      (doctor) =>
                        doctor.id === schedule.doctorId
                    )?.name ?? "Unknown doctor"}
                  </td>

                  <td className="px-4 py-4">
                    {schedule.day}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {schedule.startTime} - {schedule.endTime}
                  </td>

                  <td className="px-4 py-4">
                    {schedule.slotMinutes} min
                  </td>

                  <td className="px-4 py-4">
                    {operational ? slotCount(schedule) : 0}
                  </td>

                  <td className="px-4 py-4">
                    <Badge
                      variant={
                        operational ? "success" : "warning"
                      }
                    >
                      {operational
                        ? "Active"
                        : schedule.active
                          ? "Unavailable"
                          : "Inactive"}
                    </Badge>
                  </td>

                  {canManage && (
                    <td className="px-4 py-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openForm(schedule)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            No schedules match the selected filters.
          </p>
        )}
      </div>
    </section>
  );
}
