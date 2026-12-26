"use client";

import { useMemo, useState } from "react";
import { Icon } from "./icons";
import { JOBS, useBookingJob } from "./BookingContext";
import { PhoneMock } from "./PhoneMock";

const TIMES = ["8 am", "10 am", "1 pm", "3 pm"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function startOfWeek(d: Date) {
  const date = new Date(d);
  const day = date.getDay();
  // On a weekend, jump to next Monday rather than showing an all-past working week.
  const diff = day === 0 ? 1 : day === 6 ? 2 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(d: Date, n: number) {
  const date = new Date(d);
  date.setDate(date.getDate() + n);
  return date;
}

// Deterministic placeholder availability so it doesn't change between renders.
function isTaken(date: Date, timeIndex: number) {
  const seed = date.getDate() * 4 + timeIndex;
  return seed % 5 === 0;
}

function isPast(date: Date, timeIndex: number) {
  const now = new Date();
  const slotHour = [8, 10, 13, 15][timeIndex];
  const slotDate = new Date(date);
  slotDate.setHours(slotHour, 0, 0, 0);
  return slotDate.getTime() < now.getTime();
}

function timeToHour(timeIndex: number) {
  return [8, 10, 13, 15][timeIndex];
}

function buildIcs(summary: string, start: Date) {
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Reehal Plumbing & Heating//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@reehalplumbing.co.uk`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    "DESCRIPTION:Reehal Plumbing & Heating call-out",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

const UK_AREA_PREFIXES = ["B", "DY", "WS", "WV"];

function looksOutOfArea(postcode: string) {
  const trimmed = postcode.trim().toUpperCase();
  if (!trimmed) return false;
  return !UK_AREA_PREFIXES.some((p) => trimmed.startsWith(p));
}

export function BookingTool() {
  const { job, setJob } = useBookingJob();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(null); // ISO date
  const [selectedTimeIndex, setSelectedTimeIndex] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [postcode, setPostcode] = useState("");
  const [stage, setStage] = useState<"form" | "sending" | "sent">("form");
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const weekStart = useMemo(() => addDays(startOfWeek(new Date()), weekOffset * 7), [weekOffset]);
  const days = useMemo(() => Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const jobDef = JOBS.find((j) => j.key === job)!;

  const selectedDate = selectedDay ? new Date(selectedDay) : null;
  const dayLabel = selectedDate
    ? `${DAY_NAMES[selectedDate.getDay()]} ${selectedDate.getDate()}`
    : null;
  const timeLabel = selectedTimeIndex !== null ? TIMES[selectedTimeIndex] : null;

  async function submit() {
    setError(null);
    if (!selectedDay || selectedTimeIndex === null) {
      setError("Pick a day and time first.");
      return;
    }
    if (!name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!mobile.trim()) {
      setError("Enter your mobile number.");
      return;
    }

    const start = new Date(selectedDay);
    start.setHours(timeToHour(selectedTimeIndex), 0, 0, 0);

    setStage("sending");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: mobile.trim(),
          jobType: jobDef.label,
          preferredAt: start.toISOString(),
          description: postcode.trim() ? `Postcode: ${postcode.trim()}` : undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Something went wrong — please call instead.");
        setStage("form");
        return;
      }
      setBookingId(body.bookingId ?? null);
      setStage("sent");
    } catch {
      setError("Could not reach the server — please call instead.");
      setStage("form");
    }
  }

  function changeTime() {
    setStage("form");
    setBookingId(null);
  }

  function downloadIcs() {
    if (!selectedDay || selectedTimeIndex === null) return;
    const start = new Date(selectedDay);
    start.setHours(timeToHour(selectedTimeIndex), 0, 0, 0);
    const ics = buildIcs(`${jobDef.label} — Reehal Plumbing & Heating`, start);
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reehal-plumbing-booking.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  const outOfArea = looksOutOfArea(postcode);

  return (
    <div className="booking-tool-wrap">
      <div className="booking-tool">
        {stage !== "sent" ? (
          <>
            <div className="bt-block">
              <h3 className="bt-label">What needs fixing?</h3>
              <div className="job-grid" role="group" aria-label="What needs fixing?">
                {JOBS.map((j) => (
                  <button
                    key={j.key}
                    type="button"
                    className={`job-btn${job === j.key ? " is-selected" : ""}`}
                    onClick={() => setJob(j.key)}
                    aria-pressed={job === j.key}
                  >
                    <Icon name={j.icon} size={44} />
                    <span>{j.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bt-block">
              <div className="bt-week-head">
                <div>
                  <h3 className="bt-label">When suits you?</h3>
                  <p className="bt-week-range">
                    {days[0].getDate()} to {days[4].getDate()} {MONTH_NAMES[days[4].getMonth()]}
                  </p>
                </div>
                <div className="bt-week-nav">
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                    disabled={weekOffset === 0}
                  >
                    <Icon name="chevron-left" size={18} />
                  </button>
                  <button type="button" aria-label="Next week" onClick={() => setWeekOffset((w) => w + 1)}>
                    <Icon name="chevron-right" size={18} />
                  </button>
                </div>
              </div>

              <div className="slot-grid">
                {days.map((d) => {
                  const iso = d.toISOString();
                  return (
                    <div className="slot-col" key={iso}>
                      <div className="slot-day-name">{DAY_NAMES[d.getDay()]}</div>
                      <div className="slot-day-num">{d.getDate()}</div>
                      {TIMES.map((t, i) => {
                        const taken = isTaken(d, i) || isPast(d, i);
                        const isSelected = selectedDay === iso && selectedTimeIndex === i;
                        return (
                          <button
                            key={t}
                            type="button"
                            className={`slot-btn${isSelected ? " is-selected" : ""}${taken ? " is-taken" : ""}`}
                            disabled={taken}
                            onClick={() => {
                              setSelectedDay(iso);
                              setSelectedTimeIndex(i);
                            }}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bt-block">
              <div className="bt-fields">
                <label className="bt-field">
                  <span>Name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </label>
                <label className="bt-field">
                  <span>Mobile</span>
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="07700 900123..."
                    inputMode="tel"
                  />
                </label>
                <label className="bt-field">
                  <span>Postcode</span>
                  <input
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="B66 1AA..."
                  />
                </label>
              </div>
              {outOfArea && <p className="bt-note">Call to check — looks outside the usual area, but we can likely still help.</p>}
              {error && <p className="bt-error">{error}</p>}
              <button
                type="button"
                className="btn-primary bt-submit"
                onClick={submit}
                disabled={stage === "sending"}
              >
                {stage === "sending" ? "Sending…" : "Ask for this time"}
              </button>
            </div>
          </>
        ) : (
          <div className="bt-confirm">
            <div className="bt-confirm-badge">
              <div className="bt-confirm-day">{dayLabel?.split(" ")[0]}</div>
              <div className="bt-confirm-num">{dayLabel?.split(" ")[1]}</div>
              <div className="bt-confirm-month">{selectedDate ? MONTH_NAMES[selectedDate.getMonth()] : ""}</div>
            </div>
            <div>
              <h3>Sent to Harpreet</h3>
              <p>
                {jobDef.label}, {timeLabel}.
                <br />
                Waiting for him to confirm — you&apos;ll get a text.
              </p>
              <div className="bt-confirm-actions">
                <button type="button" className="btn-primary" onClick={downloadIcs}>
                  Add to my calendar
                </button>
                <button type="button" className="btn-outline" onClick={changeTime}>
                  Change the time
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <PhoneMock jobLabel={jobDef.label} dayLabel={dayLabel} timeLabel={timeLabel} sent={stage === "sent"} />
    </div>
  );
}
