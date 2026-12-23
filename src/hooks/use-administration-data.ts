"use client";

import { useSyncExternalStore } from "react";
import {
  hospitals,
  branches,
  departments,
  staffMembers,
  wards,
} from "@/data/administration";

const initialData = {
  hospitals,
  branches,
  departments,
  staffMembers,
  wards,
};

type AdministrationData = typeof initialData;
type Collection = keyof AdministrationData;

type Update<T> = T | ((previous: T) => T);

const STORAGE_KEY = "medcore.demo.administration.v1";
const CHANGE_EVENT = "medcore-administration-change";

const initialSnapshot = JSON.stringify(initialData);

let memorySnapshot: string | null = null;

function isValidSnapshot(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return false;
    }

    return (Object.keys(initialData) as Collection[]).every(
      (key) =>
        Array.isArray(parsed[key]) &&
        parsed[key].every(
          (item: unknown) =>
            item !== null &&
            typeof item === "object" &&
            "id" in item &&
            typeof item.id === "string"
        )
    );
  } catch {
    return false;
  }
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

    return stored && isValidSnapshot(stored)
      ? stored
      : initialSnapshot;
  } catch {
    return initialSnapshot;
  }
}

function getServerSnapshot(): string {
  return initialSnapshot;
}

function subscribe(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      memorySnapshot = null;
      callback();
    }
  }

  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function updateCollection<K extends Collection>(
  key: K,
  update: Update<AdministrationData[K]>
) {
  const current = JSON.parse(
    getSnapshot()
  ) as AdministrationData;

  const nextValue =
    typeof update === "function"
      ? update(current[key])
      : update;

  const next = {
    ...current,
    [key]: nextValue,
  };

  const snapshot = JSON.stringify(next);

  try {
    window.localStorage.setItem(STORAGE_KEY, snapshot);
    memorySnapshot = null;
  } catch {
    memorySnapshot = snapshot;
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useAdministrationData<K extends Collection>(
  key: K
): [
  AdministrationData[K],
  (update: Update<AdministrationData[K]>) => void
] {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const data = JSON.parse(snapshot) as AdministrationData;

  return [
    data[key],
    (update) => updateCollection(key, update),
  ];
}
