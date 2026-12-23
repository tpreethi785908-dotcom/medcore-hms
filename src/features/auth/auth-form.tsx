"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { ROLE_DEFINITIONS } from "@/constants/roles";
import type { UserRole } from "@/types/roles";
import {
  createDemoSession,
  isUserRole,
} from "./demo-session";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const registering = mode === "register";

  const [name, setName] = useState("Demo User");
  const [role, setRole] = useState<UserRole>("HOSPITAL_ADMIN");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Enter a fictional display name.");
      return;
    }

    if (!isUserRole(role)) {
      setError("Select a valid demonstration role.");
      return;
    }

    if (!confirmed) {
      setError("Confirm that you are using demonstration data.");
      return;
    }

    try {
      createDemoSession(name, role);
      router.push("/dashboard");
    } catch {
      setError("Unable to create a browser session. Please try again.");
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:underline"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">
          {registering ? "Create demo profile" : "Welcome back"}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {registering
            ? "Create a fictional profile to explore MedCore HMS."
            : "Select a demonstration role to enter your workspace."}
        </p>
      </div>

      <div className="mb-6 flex gap-3 rounded-xl border border-teal-200 bg-teal-50 p-3">
        <ShieldCheck
          size={21}
          className="shrink-0 text-teal-700"
        />
        <p className="text-xs leading-relaxed text-teal-900">
          This is a frontend demonstration, not real authentication.
          Do not enter personal information or real passwords.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField id="demo-name" label="Fictional display name" required>
          <Input
            id="demo-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Demo User"
            maxLength={80}
            required
            autoComplete="off"
          />
        </FormField>

        <FormField id="demo-role" label="Select user role" required>
          <Select
            id="demo-role"
            value={role}
            onChange={(event) => {
              if (isUserRole(event.target.value)) {
                setRole(event.target.value);
              }
            }}
            required
          >
            {Object.entries(ROLE_DEFINITIONS).map(
              ([value, definition]) => (
                <option key={value} value={value}>
                  {definition.label}
                </option>
              )
            )}
          </Select>
        </FormField>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Selected workspace
          </p>
          <p className="mt-2 font-semibold text-slate-900">
            {ROLE_DEFINITIONS[role].label}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {ROLE_DEFINITIONS[role].description}
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
          <Checkbox
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
          <span>
            I understand that this is a demonstration and
            will use fictional information only.
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <Button type="submit" className="w-full">
          {registering ? "Create demo profile" : "Enter workspace"}
          <ArrowRight size={18} />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {registering ? "Already exploring MedCore?" : "New to MedCore?"}
        {" "}
        <Link
          href={registering ? "/login" : "/register"}
          className="font-semibold text-teal-700 hover:underline"
        >
          {registering ? "Sign in" : "Create demo profile"}
        </Link>
      </p>
    </div>
  );
}