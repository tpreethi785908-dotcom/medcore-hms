import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  HeartPulse,
  ShieldCheck,
  Users,
  Activity,
} from "lucide-react";

const features = [
  {
    icon: HeartPulse,
    title: "Connected healthcare",
    description: "One workspace for hospital operations.",
  },
  {
    icon: Users,
    title: "Nine user roles",
    description: "Dedicated demonstration workspaces.",
  },
  {
    icon: Activity,
    title: "Operational visibility",
    description: "Explore hospital management workflows.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src="/branding/medcore-mark.svg"
              alt=""
              width={48}
              height={48}
            />
            <span className="text-2xl font-bold">MedCore HMS</span>
          </Link>

          <div className="mt-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">
              Hospital management platform
            </p>

            <h1 className="mt-5 text-4xl font-bold leading-tight xl:text-5xl">
              Connected Care.
              <span className="mt-2 block text-teal-300">
                Smarter Management.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-slate-300">
              Explore a modern hospital management workspace
              designed for connected healthcare operations.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                  <feature.icon size={22} />
                </div>
                <div>
                  <p className="font-semibold">{feature.title}</p>
                  <p className="mt-1 text-sm text-slate-300">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center gap-3 border-t border-white/10 pt-6 text-sm text-slate-300">
          <ShieldCheck size={20} className="text-teal-300" />
          Frontend demonstration. Synthetic data only.
        </div>
      </section>

      <section className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8">
        <Link
          href="/"
          className="mb-7 flex items-center gap-3 lg:hidden"
        >
          <Image
            src="/branding/medcore-mark.svg"
            alt=""
            width={44}
            height={44}
          />
          <span className="text-xl font-bold text-slate-900">
            MedCore HMS
          </span>
        </Link>

        <div className="w-full max-w-md">
          {children}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          MedCore HMS | Frontend demonstration
        </p>
      </section>
    </main>
  );
}