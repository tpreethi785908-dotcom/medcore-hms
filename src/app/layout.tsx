import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BRAND } from "@/constants/brand";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MedCore HMS | Hospital Management Platform",
    template: "%s | MedCore HMS",
  },
  description: BRAND.description,
  applicationName: BRAND.fullName,
  keywords: [
    "MedCore HMS",
    "Hospital Management",
    "Healthcare Dashboard",
    "Patient Management",
    "Hospital Administration",
  ],
  icons: {
    icon: [
      {
        url: "/branding/medcore-mark.svg",
        type: "image/svg+xml",
      },
    ],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F172A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
