import type { Week } from "./ReehalHome";

/** Made-up times, for looking at the design only. Never use this on the live site. */
export const demoWeeks: Week[] = [4, 11, 18].map((monday, w) => ({
  days: [0, 1, 2, 3, 4].map((d) => ({
    slots: [8, 10, 13, 15].map((hour, row) => {
      const iso = (h: number) => `2027-01-${String(monday + d).padStart(2, "0")}T${String(h).padStart(2, "0")}:00:00Z`;
      return { start: iso(hour), end: iso(hour + 2), taken: [0, 1, 5, 9, 12, 13, 18, 22, 24, 30, 31, 37, 43, 48, 54].includes(w * 20 + row * 5 + d) };
    }),
  })),
}));
