"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Users,
  CalendarDays,
  ArrowLeft,
  CheckCircle2,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";

type Errors = {
  name?: string;
  department?: string;
  confirmed?: string;
};

export default function UIPreviewPage() {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [action, setAction] = useState("");

  function resetForm() {
    setName("");
    setDepartment("");
    setNotes("");
    setConfirmed(false);
    setErrors({});
    setSubmitted(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Enter a valid fictional patient name.";
    }

    if (!department) {
      nextErrors.department = "Select a department.";
    }

    if (!confirmed) {
      nextErrors.confirmed = "Confirm the demonstration information.";
    }

    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary p-3 text-primary-foreground">
              <HeartPulse size={25} aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-lg font-bold">MedCore HMS</h1>
              <p className="text-xs text-muted-foreground">
                Component laboratory
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section className="medcore-gradient rounded-panel p-6 sm:p-10">
          <Badge variant="primary">Development preview</Badge>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            MedCore Design System
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-teal-50">
            A consistent interface for connected hospital operations.
            Test reusable controls, validation, status indicators
            and dashboard cards.
          </p>

          <p className="mt-5 text-xs text-teal-100">
            Synthetic data only. No patient records are stored.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <Users className="text-primary" aria-hidden="true" />
              <CardDescription>Total patients</CardDescription>
              <CardTitle className="text-3xl">2,480</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="success">Demo statistics</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CalendarDays className="text-primary" aria-hidden="true" />
              <CardDescription>Appointments</CardDescription>
              <CardTitle className="text-3xl">124</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="info">Demo statistics</Badge>
            </CardContent>
          </Card>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Button variants</CardTitle>
                <CardDescription>
                  Test actions and disabled controls.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => setAction("Primary action")}>
                    Primary
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => setAction("Secondary action")}
                  >
                    Secondary
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => setAction("Outline action")}
                  >
                    Outline
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => setAction("Ghost action")}
                  >
                    Ghost
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => setAction("Danger action preview")}
                  >
                    Danger
                  </Button>

                  <Button
                    size="icon"
                    aria-label="Add demonstration item"
                    onClick={() => setAction("Add action")}
                  >
                    <Plus size={19} aria-hidden="true" />
                  </Button>

                  <Button disabled>Disabled</Button>
                </div>

                <div
                  role="status"
                  className="rounded-control bg-surface-muted p-3 text-sm text-muted-foreground"
                >
                  {action
                    ? `${action}: button event received.`
                    : "Select a button to test its action."}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status indicators</CardTitle>
                <CardDescription>
                  Standard hospital workflow statuses.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-3">
                <Badge>Inactive</Badge>
                <Badge variant="success">Confirmed</Badge>
                <Badge variant="warning">Pending</Badge>
                <Badge variant="info">In progress</Badge>
                <Badge variant="danger">Cancelled</Badge>
                <Badge variant="primary">Completed</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Disabled controls</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <Label htmlFor="disabled-input">
                  Unavailable field
                </Label>

                <Input
                  id="disabled-input"
                  placeholder="Disabled input"
                  disabled
                />

                <div className="flex items-center gap-2">
                  <Checkbox id="disabled-checkbox" disabled />
                  <Label htmlFor="disabled-checkbox">
                    Disabled checkbox
                  </Label>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Patient registration</CardTitle>
              <CardDescription>
                Test form controls using fictional information.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="space-y-5">
                <FormField
                  id="patient-name"
                  label="Patient name"
                  required
                  description="Use a fictional name only."
                  error={errors.name}
                >
                  <Input
                    id="patient-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setSubmitted(false);
                    }}
                    placeholder="Enter fictional name"
                    required
                    maxLength={80}
                    invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name
                        ? "patient-name-description patient-name-error"
                        : "patient-name-description"
                    }
                  />
                </FormField>

                <FormField
                  id="department"
                  label="Department"
                  required
                  error={errors.department}
                >
                  <Select
                    id="department"
                    value={department}
                    required
                    invalid={Boolean(errors.department)}
                    aria-describedby={
                      errors.department
                        ? "department-error"
                        : undefined
                    }
                    onChange={(event) => {
                      setDepartment(event.target.value);
                      setSubmitted(false);
                    }}
                  >
                    <option value="">Select department</option>
                    <option value="general">General Medicine</option>
                    <option value="cardiology">Cardiology</option>
                    <option value="neurology">Neurology</option>
                    <option value="orthopaedics">Orthopaedics</option>
                  </Select>
                </FormField>

                <FormField
                  id="notes"
                  label="Demonstration notes"
                  description="Do not enter real medical information."
                >
                  <Textarea
                    id="notes"
                    value={notes}
                    maxLength={500}
                    aria-describedby="notes-description"
                    onChange={(event) => {
                      setNotes(event.target.value);
                      setSubmitted(false);
                    }}
                    placeholder="Enter fictional notes"
                  />
                </FormField>

                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="confirmation"
                      checked={confirmed}
                      required
                      aria-invalid={Boolean(errors.confirmed)}
                      aria-describedby={
                        errors.confirmed
                          ? "confirmation-error"
                          : undefined
                      }
                      onChange={(event) => {
                        setConfirmed(event.target.checked);
                        setSubmitted(false);
                      }}
                    />

                    <Label htmlFor="confirmation">
                      I confirm that this is demonstration data.
                    </Label>
                  </div>

                  {errors.confirmed && (
                    <p
                      id="confirmation-error"
                      role="alert"
                      className="text-xs font-medium text-red-600"
                    >
                      {errors.confirmed}
                    </p>
                  )}
                </div>

                {submitted && (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-control border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                  >
                    <CheckCircle2
                      size={20}
                      className="shrink-0"
                      aria-hidden="true"
                    />

                    <div>
                      <p className="font-semibold">
                        Form validation successful
                      </p>
                      <p className="mt-1">
                        Demonstration completed. No data was stored.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>

              <CardFooter className="justify-end">
                <Button variant="outline" onClick={resetForm}>
                  Reset
                </Button>

                <Button type="submit">
                  Register Patient
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>

        <footer className="border-t border-border py-5 text-center text-xs text-muted-foreground">
          MedCore HMS | Frontend development preview | Synthetic data only
        </footer>
      </div>
    </main>
  );
}
