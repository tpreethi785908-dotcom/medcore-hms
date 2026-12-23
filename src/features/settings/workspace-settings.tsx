"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  ShieldCheck,
  Settings,
  Database,
  Info,
  LogOut,
  Save,
} from "lucide-react";

import { useDemoSession } from "@/hooks/use-demo-session";
import {
  createDemoSession,
  clearDemoSession,
} from "@/features/auth/demo-session";
import { ROLE_DEFINITIONS } from "@/constants/roles";
import { BRAND } from "@/constants/brand";

export function WorkspaceSettings() {
  const session = useDemoSession();

  if (!session) {
    return (
      <section className="medcore-card mx-auto max-w-xl p-6">
        <h1 className="text-xl font-bold">Workspace settings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage your demonstration profile.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <SettingsContent
      key={session.createdAt}
      initialName={session.name}
      role={session.role}
    />
  );
}

function SettingsContent({
  initialName,
  role,
}: {
  initialName: string;
  role: keyof typeof ROLE_DEFINITIONS;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const value = name.trim();

    if (value.length < 2 || value.length > 80) {
      setError("Enter a name containing 2 to 80 characters.");
      return;
    }

    try {
      createDemoSession(value, role);
    } catch {
      setError("Unable to save the demonstration profile.");
    }
  }

  function signOut() {
    try {
      clearDemoSession();
      router.replace("/login");
    } catch {
      setError("Unable to clear the demonstration session.");
    }
  }

  const changed = name.trim() !== initialName;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-teal-700">
          Personal workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Workspace settings
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage your demonstration profile and view application information.
        </p>
      </div>

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
        Demonstration only. These settings do not manage real hospital
        accounts, passwords or security permissions.
      </div>

      <section className="medcore-card overflow-hidden">
        <div className="medcore-gradient flex flex-wrap items-center gap-4 p-5 sm:p-6">
          <div className="rounded-xl bg-white/15 p-3">
            <UserRound size={26} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-teal-100">
              Demonstration profile
            </p>
            <h2 className="break-words text-xl font-bold">
              {initialName}
            </h2>
            <p className="mt-1 text-sm text-teal-100">
              {ROLE_DEFINITIONS[role].label}
            </p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-semibold">Profile information</h2>
            <p className="mt-1 text-sm text-slate-500">
              Update the name shown in your workspace.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="text-sm font-medium"
              >
                Display name
              </label>
              <input
                id="settings-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                required
                minLength={2}
                maxLength={80}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <p className="text-sm font-medium">Current role</p>
              <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                {ROLE_DEFINITIONS[role].label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!changed}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Save size={16} aria-hidden="true" />
              Save profile
            </button>

            <button
              type="button"
              disabled={!changed}
              onClick={() => {
                setName(initialName);
                setError("");
              }}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium disabled:opacity-50"
            >
              Cancel changes
            </button>

            <span
              aria-live="polite"
              className="text-xs text-slate-500"
            >
              {changed ? "Unsaved changes" : "Profile is up to date"}
            </span>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </form>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="medcore-card space-y-4 p-5">
          <div className="flex items-center gap-3">
            <ShieldCheck
              className="text-teal-700"
              size={22}
              aria-hidden="true"
            />
            <h2 className="font-semibold">Role and access</h2>
          </div>

          <p className="text-sm text-slate-600">
            {ROLE_DEFINITIONS[role].description}
          </p>

          <p className="text-sm text-slate-500">
            Role selection is simulated. It is not secure
            authentication or production authorization.
          </p>

          <p className="text-sm text-slate-500">
            Sign out and select another demonstration role to
            explore a different workspace.
          </p>
        </section>

        <section className="medcore-card space-y-4 p-5">
          <div className="flex items-center gap-3">
            <Database
              className="text-teal-700"
              size={22}
              aria-hidden="true"
            />
            <h2 className="font-semibold">Data and privacy</h2>
          </div>

          <p className="text-sm text-slate-600">
            Demonstration records are stored in this browser.
            Your temporary profile uses session storage.
          </p>

          <p className="text-sm text-slate-500">
            Do not enter real patient information, passwords,
            payment credentials or confidential medical data.
          </p>

          <p className="text-sm text-slate-500">
            Signing out does not delete hospital demonstration records.
          </p>
        </section>

        <section className="medcore-card space-y-4 p-5">
          <div className="flex items-center gap-3">
            <Settings
              className="text-teal-700"
              size={22}
              aria-hidden="true"
            />
            <h2 className="font-semibold">Application information</h2>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Application</dt>
              <dd className="font-medium">{BRAND.fullName}</dd>
            </div>

            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Version</dt>
              <dd className="font-medium">{BRAND.version}</dd>
            </div>

            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Environment</dt>
              <dd className="font-medium">Frontend demonstration</dd>
            </div>

            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Supported roles</dt>
              <dd className="font-medium">
                {Object.keys(ROLE_DEFINITIONS).length}
              </dd>
            </div>
          </dl>
        </section>

        <section className="medcore-card space-y-4 p-5">
          <div className="flex items-center gap-3">
            <Info
              className="text-teal-700"
              size={22}
              aria-hidden="true"
            />
            <h2 className="font-semibold">About this workspace</h2>
          </div>

          <p className="text-sm text-slate-600">
            MedCore HMS demonstrates connected hospital management
            workflows using Next.js, React, TypeScript and Tailwind CSS.
          </p>

          <p className="text-sm text-slate-500">
            This application is a frontend internship project,
            not a production medical information system.
          </p>
        </section>
      </div>

      <section className="medcore-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-semibold">End demonstration session</h2>
          <p className="mt-1 text-sm text-slate-500">
            Return to the sign-in page without deleting demo records.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </section>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
