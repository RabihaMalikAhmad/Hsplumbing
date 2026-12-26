"use client";

import ReehalHome from "@/components/reehal-design-kit/ReehalHome";
import { demoWeeks } from "@/components/reehal-design-kit/demoWeeks";

// Demo stub only — intentionally does not touch the real database, calendar
// or texts. Swapped for the real onSubmit once the look is approved (step 6).
async function demoSubmit() {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ok: true };
}

export default function Home() {
  return <ReehalHome weeks={demoWeeks} onSubmit={demoSubmit} />;
}
