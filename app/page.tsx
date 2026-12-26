"use client";

import { useEffect, useState } from "react";
import ReehalHome, { type Week, type BookingRequest } from "@/components/reehal-design-kit/ReehalHome";

async function realSubmit(request: BookingRequest) {
  try {
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: request.name,
        phone: request.mobile,
        jobType: request.job,
        preferredAt: request.start,
        description: `Postcode: ${request.postcode}`,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, message: body.error || "That didn't send. Try again, or call 07857 873515." };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: "That didn't send. Try again, or call 07857 873515." };
  }
}

export default function Home() {
  const [weeks, setWeeks] = useState<Week[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/availability")
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "Could not load live availability.");
        if (!cancelled) setWeeks(body.weeks);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load live availability.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24, fontFamily: "sans-serif" }}>
        <p>{error} Call 07857 873515 to book directly.</p>
      </div>
    );
  }

  if (!weeks) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif", color: "#46604f" }}>
        Loading available times…
      </div>
    );
  }

  return <ReehalHome weeks={weeks} onSubmit={realSubmit} />;
}
