import { NextResponse } from "next/server";
import { getBusyIntervals } from "@/lib/googleCalendar";

const SLOT_HOURS = [8, 10, 13, 15]; // 2-hour blocks: 8-10, 10-12, 13-15, 15-17
const WORKING_WEEKS = 3;

// London-local Y/M/D for a given instant, so slot times line up with the
// business's actual working day regardless of the server's own timezone.
function londonParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") };
}

// Build an ISO instant for a given London calendar date + local hour, correct
// across BST/GMT clock changes (relies on the runtime's Europe/London data).
function londonDateTimeISO(year: number, month: number, day: number, hour: number) {
  const guessUTC = new Date(Date.UTC(year, month - 1, day, hour, 0, 0));
  const offsetCheck = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  }).formatToParts(guessUTC);
  const offsetStr = offsetCheck.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const match = offsetStr.match(/GMT([+-]\d+)?/);
  const offsetHours = match?.[1] ? Number(match[1]) : 0;
  return new Date(Date.UTC(year, month - 1, day, hour - offsetHours, 0, 0)).toISOString();
}

function addDays(year: number, month: number, day: number, n: number) {
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + n);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function isWeekday(year: number, month: number, day: number) {
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return dow >= 1 && dow <= 5;
}

export async function GET() {
  const now = new Date();
  const { year, month, day, hour } = londonParts(now);

  // Collect the next WORKING_WEEKS * 5 weekday dates, starting today.
  const dates: { year: number; month: number; day: number }[] = [];
  let cursor = { year, month, day };
  let guard = 0;
  while (dates.length < WORKING_WEEKS * 5 && guard < 60) {
    if (isWeekday(cursor.year, cursor.month, cursor.day)) dates.push(cursor);
    cursor = addDays(cursor.year, cursor.month, cursor.day, 1);
    guard++;
  }

  const rangeStart = londonDateTimeISO(dates[0].year, dates[0].month, dates[0].day, 0);
  const lastDate = dates[dates.length - 1];
  const rangeEnd = londonDateTimeISO(lastDate.year, lastDate.month, lastDate.day, 23);

  let busy: { start: string; end: string }[] = [];
  try {
    busy = await getBusyIntervals(rangeStart, rangeEnd);
  } catch (err) {
    console.error("Falling back to all-free availability — could not read Google Calendar:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Could not read live availability from the calendar. Please call or try again shortly." },
      { status: 502 }
    );
  }

  function overlapsBusy(startISO: string, endISO: string) {
    const start = new Date(startISO).getTime();
    const end = new Date(endISO).getTime();
    return busy.some((b) => {
      const bStart = new Date(b.start).getTime();
      const bEnd = new Date(b.end).getTime();
      return start < bEnd && end > bStart;
    });
  }

  const todayKey = `${year}-${month}-${day}`;
  const weeksOut: { days: { slots: { start: string; end: string; taken: boolean }[] }[] }[] = [];

  for (let w = 0; w < WORKING_WEEKS; w++) {
    const weekDates = dates.slice(w * 5, w * 5 + 5);
    const days = weekDates.map(({ year: y, month: m, day: d }) => {
      const dayKey = `${y}-${m}-${d}`;
      const slots = SLOT_HOURS.map((h) => {
        const startISO = londonDateTimeISO(y, m, d, h);
        const endISO = londonDateTimeISO(y, m, d, h + 2);
        const isPast = dayKey === todayKey && h <= hour;
        return { start: startISO, end: endISO, taken: isPast || overlapsBusy(startISO, endISO) };
      });
      return { slots };
    });
    weeksOut.push({ days });
  }

  return NextResponse.json({ weeks: weeksOut });
}
