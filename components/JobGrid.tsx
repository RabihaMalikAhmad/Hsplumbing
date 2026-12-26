"use client";

import { Icon } from "./icons";
import { JOBS, useBookingJob } from "./BookingContext";

export function JobGrid() {
  const { setJob } = useBookingJob();

  function pick(key: (typeof JOBS)[number]["key"]) {
    setJob(key);
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="job-cards">
      {JOBS.map((j) => (
        <button key={j.key} type="button" className="job-card" onClick={() => pick(j.key)}>
          <Icon name={j.icon} size={128} strokeWidth={1.2} />
          <h3>{j.label}</h3>
          <p>{j.sub}</p>
        </button>
      ))}
    </div>
  );
}
