"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import type { IconName } from "./icons";

export type JobKey = "leak" | "boiler" | "heating" | "blockage" | "bathroom" | "unsure";

export const JOBS: { key: JobKey; label: string; sub: string; icon: IconName }[] = [
  { key: "leak", label: "Leak or tap", sub: "Drips, taps, toilets and pipework", icon: "tap" },
  { key: "boiler", label: "Boiler", sub: "New boilers, repairs and servicing", icon: "boiler" },
  { key: "heating", label: "Heating", sub: "Underfloor heating and smart thermostats", icon: "heating" },
  { key: "blockage", label: "Blockage", sub: "Sinks, toilets and drains", icon: "blockage" },
  { key: "bathroom", label: "Bathroom", sub: "Full or partial refits", icon: "bathroom" },
  { key: "unsure", label: "Not sure", sub: "Tell him what you can see or hear", icon: "chat" },
];

const BookingCtx = createContext<{
  job: JobKey;
  setJob: (j: JobKey) => void;
} | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [job, setJob] = useState<JobKey>("leak");
  return <BookingCtx.Provider value={{ job, setJob }}>{children}</BookingCtx.Provider>;
}

export function useBookingJob() {
  const ctx = useContext(BookingCtx);
  if (!ctx) throw new Error("useBookingJob must be used within BookingProvider");
  return ctx;
}
