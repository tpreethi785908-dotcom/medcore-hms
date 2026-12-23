"use client";

import { useSyncExternalStore } from "react";

import {
  labTests,
  labOrders,
  pharmacyStock,
  dispensingRecords,
  invoices,
  payments,
} from "@/data/hospital-services";

const initialData = {
  labTests,
  labOrders,
  pharmacyStock,
  dispensingRecords,
  invoices,
  payments,
};

type HospitalServicesData = typeof initialData;
type Collection = keyof HospitalServicesData;

type Update<T> = T | ((previous: T) => T);

const STORAGE_KEY = "medcore.demo.hospital-services.v1";
const CHANGE_EVENT = "medcore-hospital-services-change";

const initialSnapshot = JSON.stringify(initialData);

let memorySnapshot: string | null = null;

function isValidSnapshot(value: unknown): boolean {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Record<string, unknown>;

  return Object.keys(initialData).every((key) => {
    const collection = data[key];

    return (
      Array.isArray(collection) &&
      collection.every(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          typeof item.id === "string"
      )
    );
  });
}

function getSnapshot(): string {
  if (typeof window === "undefined") {
    return initialSnapshot;
  }

  if (memorySnapshot !== null) {
    return memorySnapshot;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (
      stored &&
      isValidSnapshot(JSON.parse(stored))
    ) {
      return stored;
    }
  } catch {
    return initialSnapshot;
  }

  return initialSnapshot;
}

function getServerSnapshot(): string {
  return initialSnapshot;
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (
      event.key === STORAGE_KEY ||
      event.key === null
    ) {
      memorySnapshot = null;
      callback();
    }
  }

  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function updateHospitalServices(
  update: (
    previous: HospitalServicesData
  ) => HospitalServicesData
): void {
  if (typeof window === "undefined") {
    throw new Error("Browser storage is unavailable.");
  }

  const previous = JSON.parse(
    getSnapshot()
  ) as HospitalServicesData;

  const updated = update(previous);

  if (updated === previous) {
    return;
  }

  const serialized = JSON.stringify(updated);

  if (!isValidSnapshot(updated)) {
    throw new Error("Invalid hospital services data.");
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      serialized
    );

    memorySnapshot = null;
  } catch {
    memorySnapshot = serialized;
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useHospitalServicesData<
  K extends Collection
>(
  key: K
): [
  HospitalServicesData[K],
  (update: Update<HospitalServicesData[K]>) => void
] {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const data = JSON.parse(
    snapshot
  ) as HospitalServicesData;

  function setCollection(
    update: Update<HospitalServicesData[K]>
  ) {
    updateHospitalServices((previous) => ({
      ...previous,
      [key]:
        typeof update === "function"
          ? update(previous[key])
          : update,
    }));
  }

  return [data[key], setCollection];
}
