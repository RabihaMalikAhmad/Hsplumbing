"use client";
/**
 * Reehal Plumbing & Heating homepage.
 * This file IS the design. Do not redraw icons, change spacing, colours, sizes or words.
 * Only connect the two props to the existing booking code:
 *   weeks     real free and taken slots from Harpreet's Google Calendar
 *   onSubmit  saves the request (database, calendar hold, text to Harpreet)
 */
import { Fragment, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import "./reehal-home.css";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

const display = Funnel_Display({ subsets: ["latin"], variable: "--rh-display" });
const sans = Funnel_Sans({ subsets: ["latin"], variable: "--rh-sans" });

/** start and end are full ISO times, for example "2027-01-05T10:00:00Z" */
export type Slot = { start: string; end: string; taken: boolean };
/** One entry per working week. Each day lists its slots in time order. */
export type Week = { days: { slots: Slot[] }[] };
export type BookingRequest = { requestId: string; job: string; start: string; end: string; name: string; mobile: string; postcode: string };
export type Props = { weeks: Week[]; onSubmit: (request: BookingRequest) => Promise<{ ok: boolean; message?: string }> };

const I = {
tap: 'M3 9h10a5 5 0 0 1 5 5v1h-4v-1a1 1 0 0 0-1-1H3zM8 9V6M5 5.500h6M16 17.800c1 1.300 1.500 2 1.500 2.700a1.500 1.500 0 0 1-3 0c0-.700.500-1.400 1.500-2.700z',
boiler: 'M5 3h14v15H5zM9 18v3M15 18v3M12 6.500c1.900 2 2.900 3.300 2.900 4.900a2.900 2.900 0 0 1-5.800 0c0-1.600 1-2.900 2.900-4.900z',
rad: 'M4 5v14M8 5v14M12 5v14M16 5v14M20 5v14M4 8h16M4 16h16M8 19v2.500M16 19v2.500',
plunger: 'M12 3v10M6 19c0-3.500 2.400-6 6-6s6 2.500 6 6zM4 21.500h16',
bath: 'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V5.500a2 2 0 0 1 4 0M8.500 6h3M7 19l-1 2M17 19l1 2',
spanner: 'M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940l-3.760 3.760z',
shield: 'M12 3l7 3v5c0 4.500-3 8-7 10c-4-2-7-5.500-7-10V6zM9 12l2 2l4-4',
star: 'M12 3.500l2.600 5.400l5.900.800l-4.300 4.100l1 5.900L12 16.900l-5.200 2.800l1-5.900L3.500 9.700l5.900-.800z',
clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2',
pound: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM14.800 9.200a2.300 2.300 0 0 0-4.400.900V14c0 .900-.400 1.600-1.200 2.200h5.800M8.800 12.500h4.400',
cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15.500l2 2l4-4',
chat: 'M4 4h16v12H10l-4 4v-4H4zM9 10l2 2l4-4',
van: 'M4.500 17H2V6h12v11H8.500M14 10h4l4 4v3h-2.500M15.500 17H14M6.500 15a2 2 0 1 0 0 4a2 2 0 0 0 0-4zM17.500 15a2 2 0 1 0 0 4a2 2 0 0 0 0-4z',
phone: 'M22 16.920v3a2 2 0 0 1-2.180 2a19.790 19.790 0 0 1-8.630-3.070a19.500 19.500 0 0 1-6-6a19.790 19.790 0 0 1-3.070-8.670A2 2 0 0 1 4.110 2h3a2 2 0 0 1 2 1.720a12.840 12.840 0 0 0 .700 2.810a2 2 0 0 1-.450 2.110L8.090 9.910a16 16 0 0 0 6 6l1.270-1.270a2 2 0 0 1 2.110-.450a12.840 12.840 0 0 0 2.810.700A2 2 0 0 1 22 16.920z'
};
const JOBS = [['Leak or tap', 'Drips, taps, toilets and pipework', I.tap, 'a leak'], ['Boiler', 'New boilers, repairs and servicing', I.boiler, 'my boiler'], ['Heating', 'Underfloor heating and smart thermostats', I.rad, 'my heating'], ['Blockage', 'Sinks, toilets and drains', I.plunger, 'a blockage'], ['Bathroom', 'Full or partial refits', I.bath, 'a new bathroom'], ['Not sure', 'Tell him what you can see or hear', I.spanner, 'a plumbing problem']];
const STEPS = [['You pick a time', 'Choose from the times Harpreet has free.'], ['Harpreet says yes', 'He reads your request and texts you back. It’s booked once he does.'], ['He’s on his way', 'You get a text when he sets off.'], ['Price first, then the fix', 'He tells you the price before any work starts. Pay by cash or bank transfer.']];

const part = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", ...o }).format(new Date(iso));
const weekday = (iso: string) => part(iso, { weekday: "long" });
const dayNo = (iso: string) => part(iso, { day: "numeric" });
const month = (iso: string) => part(iso, { month: "long" });
const clock = (iso: string) => {
  const [h, m] = part(iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).split(":").map(Number);
  return { n: `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}`, half: h < 12 ? "am" : "pm" };
};
const oneTime = (iso: string) => { const c = clock(iso); return `${c.n} ${c.half}`; };
const rangeOf = (s: Slot) => { const a = clock(s.start), b = clock(s.end); return a.half === b.half ? `${a.n} to ${b.n} ${b.half}` : `${a.n} ${a.half} to ${b.n} ${b.half}`; };
const fullDay = (iso: string) => `${weekday(iso)} ${dayNo(iso)} ${month(iso)}`;
const dayBefore = (iso: string) => fullDay(new Date(new Date(iso).getTime() - 864e5).toISOString());

export default function ReehalHome({ weeks, onSubmit }: Props) {
  const all = weeks.flatMap((w) => w.days.flatMap((d) => d.slots));
  const [job, setJob] = useState(0);
  const [week, setWeek] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", mobile: "", postcode: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [shown, setShown] = useState(0);
  const [saved, setSaved] = useState(false);
  const requestId = useRef("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const CALM = "(prefers-reduced-motion: no-preference)";

  // On big screens the four steps play as you scroll. Phones and reduced motion just tap.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`(min-width: 1000px) and (min-height: 660px) and ${CALM}`, () => {
      pin.current = ScrollTrigger.create({ trigger: ".rh-stage", start: "center center", end: "+=1500", pin: true, onUpdate: (self) => setStep(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length))) });
      return () => { pin.current = null; };
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, { scope: root });

  // The booking card changes height when a request is sent, so measure again.
  useEffect(() => { ScrollTrigger.refresh(); }, [sent]);

  // Each huge icon draws itself. The van drives in.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(CALM, () => {
      gsap.fromTo(".rh-scene path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, ease: "power2.inOut" });
      if (step === 2) gsap.fromTo(".rh-scene", { x: -140 }, { x: 0, duration: 0.9, ease: "power3.out" });
    });
  }, { scope: root, dependencies: [step], revertOnUpdate: true });

  function goToStep(i: number) {
    const p = pin.current;
    if (p) window.scrollTo({ top: p.start + ((i + 0.5) / STEPS.length) * (p.end - p.start), behavior: "smooth" });
    else setStep(i);
  }

  const slot = all.find((s) => s.start === picked && !s.taken) ?? all.find((s) => !s.taken);
  const range = slot ? rangeOf(slot) : "";
  const day = slot ? weekday(slot.start) : "";
  const shortSlot = slot ? `${day}, ${range}` : "Any time";
  const days = (weeks[week]?.days ?? []).filter((d) => d.slots.length > 0);
  const firstIso = days[0]?.slots[0].start, lastIso = days[days.length - 1]?.slots[0].start;
  const again = () => { timers.current.forEach(clearTimeout); setSent(false); setShown(0); setSaved(false); setError(""); requestId.current = ""; };
  const field = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => { setForm({ ...form, [k]: e.target.value }); setError(""); };

  async function send() {
    if (busy) return;
    const missing = (["name", "mobile", "postcode"] as const).find((k) => !form[k].trim());
    if (missing) {
      setError("Add your name, mobile and postcode so Harpreet can reply.");
      document.querySelector<HTMLInputElement>(`.rh-root input[name="${{ name: "name", mobile: "tel", postcode: "postcode" }[missing]}"]`)?.focus();
      return;
    }
    if (!slot) return setError("Pick a time first.");
    setBusy(true);
    requestId.current ||= crypto.randomUUID();
    try {
      const res = await onSubmit({ requestId: requestId.current, job: JOBS[job][0], start: slot.start, end: slot.end, name: form.name.trim(), mobile: form.mobile.trim(), postcode: form.postcode.trim() });
      if (!res.ok) { setError(res.message ?? "That didn’t send. Try again, or call 07857 873515."); return; }
      setPicked(slot.start);
      setSent(true);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) setShown(3); else timers.current = [1, 2, 3].map((n) => setTimeout(() => setShown(n), 300 + n * 900));
    } catch {
      setError("That didn’t send. Try again, or call 07857 873515.");
    } finally { setBusy(false); }
  }

  function saveToCalendar() {
    if (!slot) return;
    const z = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Reehal Plumbing//EN", "BEGIN:VEVENT", `UID:${requestId.current || slot.start}@reehalplumbing.co.uk`, `DTSTAMP:${z(new Date().toISOString())}`, `DTSTART:${z(slot.start)}`, `DTEND:${z(slot.end)}`, "SUMMARY:Harpreet\\, plumber (waiting for his yes)", "DESCRIPTION:Reehal Plumbing & Heating 07857 873515", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a"); a.href = url; a.download = "harpreet-visit.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
  }

  const scenes = [
    { bg: "#c4f05b", ink: "#0e3b2c", icon: I.cal, when: "Today", say: slot ? `${fullDay(slot.start)}, ${range}, please.` : "This time, please." },
    { bg: "#0e3b2c", ink: "#c4f05b", icon: I.chat, when: "When he’s seen it", say: "Yes, that works. You’re booked." },
    { bg: "#1c6b4c", ink: "#f2ffe6", icon: I.van, when: shortSlot, say: "On my way to you now." },
    { bg: "#cfe6d2", ink: "#0e3b2c", icon: I.pound, when: "At your door", say: "Here’s the price. Happy for me to start?" },
  ];
  const v = {
    jobs: JOBS.map((j, i) => ({ name: j[0], note: j[1], icon: j[2], on: i === job, bg: i === job ? "#eef7e6" : "#ffffff", line: i === job ? "#0e3b2c" : "#d5e3d3", pick: () => { if (sent) again(); setJob(i); } })),
    days: days.map((d) => ({ name: weekday(d.slots[0].start).slice(0, 3), date: dayNo(d.slots[0].start), slots: d.slots.map((s) => {
      const on = s.start === slot?.start, t = s.taken;
      return { start: s.start, taken: t, on, time: oneTime(s.start), label: `${fullDay(s.start)}, ${rangeOf(s)}${t ? ", taken" : ""}`, bg: on ? "#c4f05b" : t ? "#f3f6f2" : "#ffffff", ink: t ? "#6b7d70" : "#0e2a20", line: on ? "#c4f05b" : t ? "#f3f6f2" : "#c6d6c9", strike: t ? "line-through" : "none", cursor: t ? "not-allowed" : "pointer", pick: () => { setPicked(s.start); requestId.current = ""; } };
    }) })),
    weekName: firstIso && lastIso ? (month(firstIso) === month(lastIso) ? `${dayNo(firstIso)} to ${dayNo(lastIso)} ${month(lastIso)}` : `${dayNo(firstIso)} ${month(firstIso)} to ${dayNo(lastIso)} ${month(lastIso)}`) : "",
    first: week === 0, last: week >= weeks.length - 1, prevInk: week === 0 ? "#a9bcae" : "#0e3b2c", nextInk: week >= weeks.length - 1 ? "#a9bcae" : "#0e3b2c",
    prev: () => setWeek(Math.max(0, week - 1)), next: () => setWeek(Math.min(weeks.length - 1, week + 1)),
    choosing: !sent, sent, error, busy, askLabel: busy ? "Sending…" : "Ask for this time", send,
    jobName: JOBS[job][0], jobText: JOBS[job][3], timeRange: range, shortSlot,
    calDay: day, calDate: slot ? dayNo(slot.start) : "", calMonth: slot ? month(slot.start) : "",
    savedTitle: "Sent to Harpreet", savedNote: "You’ll get a text once he says yes.",
    calLabel: saved ? "Added to your calendar" : "Add to my calendar", calBg: saved ? "#c4f05b" : "#0e3b2c", calInk: saved ? "#0e3b2c" : "#ffffff", addCal: saveToCalendar, reset: again,
    mineBg: sent ? "#d9efff" : "#ffffff", mineLine: sent ? "solid #d9efff" : "dashed #8fa896", m0: !sent,
    examples: [{ text: `Yes, that works. You’re booked for ${shortSlot}.`, bg: "#eef7e6", weight: 400 }, { text: `Just a reminder, I’m with you tomorrow, ${range}.`, bg: "#eef7e6", weight: 400 }, { text: "On my way to you now.", bg: "#c4f05b", weight: 600 }].slice(0, shown),
    coming: [{ icon: I.chat, title: "His yes", when: "Once he’s seen it" }, { icon: I.clock, title: "A reminder", when: slot ? dayBefore(slot.start) : "The day before" }, { icon: I.van, title: "On my way", when: shortSlot }],
    trust: [{ icon: I.shield, title: "Gas Safe", note: "Number 658223" }, { icon: I.star, title: "5.0 on Google", note: "From 4 reviews" }, { icon: I.clock, title: "24/7 call-outs", note: "For emergencies" }, { icon: I.pound, title: "Price first", note: "Agreed before he starts" }],
    steps: STEPS.map((p, i) => ({ n: i + 1, title: p[0], text: p[1], on: i === step, bg: i === step ? "#ffffff" : "transparent", dot: i === step ? "#0e3b2c" : "#d3e6cf", dotInk: i === step ? "#c4f05b" : "#0e3b2c", pick: () => goToStep(i) })),
    scene: scenes[step], phoneIcon: I.phone, setName: field("name"), setTel: field("mobile"), setPost: field("postcode"),
  };

  return (
<div ref={root} className={`rh-root ${display.variable} ${sans.variable}`} style={{ background: "#ffffff", color: "#0e2a20", fontFamily: "var(--rh-sans), sans-serif", fontSize: "17px", lineHeight: "26px", fontWeight: "400", letterSpacing: "normal", textAlign: "left" }}>

<div style={{ background: "#0e3b2c", color: "#f2ffe6", paddingBottom: "260px" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "16px 24px", display: "flex", gap: "32px", alignItems: "center" }}>
<span translate="no" style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "20px", marginRight: "auto" }}>Reehal Plumbing &amp; Heating</span>
<a className="rh-desk" href="#after" style={{ color: "#f2ffe6", textDecoration: "none", padding: "10px 0" }}>What happens</a>
<a className="rh-desk" href="#fixes" style={{ color: "#f2ffe6", textDecoration: "none", padding: "10px 0" }}>What he fixes</a>
<a href="tel:07857873515" style={{ color: "#f2ffe6", fontWeight: "600", textDecoration: "none", padding: "10px 18px", borderRadius: "999px", background: "#1d4d3c", whiteSpace: "nowrap" }}>Call Harpreet</a>
</div>
<div style={{ maxWidth: "900px", margin: "0 auto", padding: "clamp(48px, 6vw, 80px) 24px 48px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
<h1 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(44px, 6.6vw, 84px)", lineHeight: "1", letterSpacing: "-0.035em", textWrap: "balance" }}>Know exactly when your plumber’s coming.</h1>
<p style={{ margin: "0", fontSize: "21px", lineHeight: "32px", color: "#c0d9cb", maxWidth: "32em", textWrap: "balance" }}>Pick a time below and watch what happens next. Harpreet texts you at every step.</p>
</div>
</div>

<div id="book" style={{ maxWidth: "1200px", margin: "-260px auto 0", padding: "0 24px", position: "relative", display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>

<div style={{ flex: "999 1 560px", minWidth: "0", boxSizing: "border-box", background: "#ffffff", borderRadius: "24px", boxShadow: "0 1px 2px rgba(10,44,33,0.10), 0 28px 60px -20px rgba(10,44,33,0.38)", padding: "clamp(20px, 2.6vw, 32px)", display: "flex", flexDirection: "column", gap: "28px" }}>
{v.choosing && (<>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "22px", lineHeight: "28px" }}>What needs fixing?</h2>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(88px, 1fr))", gap: "10px" }}>
{v.jobs.map((j, i) => (<Fragment key={i}>
<button className="rh-job" type="button" aria-pressed={j.on} onClick={j.pick} style={{ font: "inherit", fontSize: "15px", lineHeight: "20px", fontWeight: "500", color: "#0e2a20", background: j.bg, border: `2px solid ${j.line}`, borderRadius: "16px", padding: "14px 6px 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", cursor: "pointer" }}>
<svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0e3b2c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={j.icon} /></svg>{j.name}</button>
</Fragment>))}
</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
<div style={{ marginRight: "auto" }}><h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "22px", lineHeight: "28px" }}>When suits you?</h2>
<span aria-live="polite" style={{ fontSize: "16px", lineHeight: "22px", color: "#46604f" }}>{v.weekName}</span></div>
<button type="button" aria-label="Earlier week" disabled={v.first} onClick={v.prev} style={{ width: "44px", height: "44px", borderRadius: "50%", border: "0", background: "#eef7e6", color: v.prevInk, cursor: "pointer", display: "grid", placeItems: "center" }}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7l7 7" /></svg></button>
<button type="button" aria-label="Later week" disabled={v.last} onClick={v.next} style={{ width: "44px", height: "44px", borderRadius: "50%", border: "0", background: "#eef7e6", color: v.nextInk, cursor: "pointer", display: "grid", placeItems: "center" }}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7l-7 7" /></svg></button>
</div>
{v.days.length === 0 ? (<p style={{ margin: 0 }}>No free times this week. Try the next one, or call 07857 873515.</p>) : (
<div style={{ display: "grid", gridTemplateColumns: `repeat(${v.days.length}, minmax(0, 1fr))`, gap: "8px", fontVariantNumeric: "tabular-nums" }}>
{v.days.map((d) => (
<div key={d.date + d.name} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<div style={{ textAlign: "center", fontSize: "15px", lineHeight: "20px", color: "#46604f" }}>{d.name}<br /><span style={{ fontFamily: "var(--rh-display), sans-serif", fontSize: "26px", lineHeight: "34px", fontWeight: 600, color: "#0e2a20" }}>{d.date}</span></div>
{d.slots.map((s) => (
<button key={s.start} className="rh-slot" type="button" disabled={s.taken} aria-pressed={s.on} aria-label={s.label} onClick={s.pick} style={{ font: "inherit", fontSize: "15px", fontWeight: 600, minHeight: "48px", padding: 0, borderRadius: "12px", border: `2px solid ${s.line}`, background: s.bg, color: s.ink, textDecoration: s.strike, cursor: s.cursor }}>{s.time}</button>
))}
</div>
))}
</div>)}

</div>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "flex-end" }}>
<label style={{ flex: "1 1 130px", minWidth: "0", fontSize: "15px", lineHeight: "22px", fontWeight: "500" }}>Name<input type="text" name="name" autoComplete="name" onChange={v.setName} style={{ font: "inherit", fontSize: "17px", fontWeight: "400", display: "block", marginTop: "4px", height: "52px", boxSizing: "border-box", width: "100%", padding: "0 14px", border: "2px solid #c6d6c9", borderRadius: "12px", background: "#ffffff", color: "#0e2a20" }} /></label>
<label style={{ flex: "1 1 150px", minWidth: "0", fontSize: "15px", lineHeight: "22px", fontWeight: "500" }}>Mobile<input type="tel" name="tel" autoComplete="tel" inputMode="tel" placeholder="07700 900123…" onChange={v.setTel} style={{ font: "inherit", fontSize: "17px", fontWeight: "400", display: "block", marginTop: "4px", height: "52px", boxSizing: "border-box", width: "100%", padding: "0 14px", border: "2px solid #c6d6c9", borderRadius: "12px", background: "#ffffff", color: "#0e2a20" }} /></label>
<label style={{ flex: "1 1 110px", minWidth: "0", fontSize: "15px", lineHeight: "22px", fontWeight: "500" }}>Postcode<input type="text" name="postcode" autoComplete="postal-code" placeholder="B66 1AA…" onChange={v.setPost} style={{ font: "inherit", fontSize: "17px", fontWeight: "400", display: "block", marginTop: "4px", height: "52px", boxSizing: "border-box", width: "100%", padding: "0 14px", border: "2px solid #c6d6c9", borderRadius: "12px", background: "#ffffff", color: "#0e2a20" }} /></label>
<button type="button" onClick={v.send} style={{ flex: "1 1 170px", font: "inherit", fontWeight: "600", height: "52px", border: "0", borderRadius: "12px", background: "#0e3b2c", color: "#ffffff", cursor: "pointer" }} disabled={v.busy}>{v.askLabel}</button>
</div>
{v.error && (<><p role="alert" style={{ margin: "0", color: "#a81e0c", fontWeight: "500" }}>{v.error}</p></>)}
</div>
</>)}
{v.sent && (<>
<div className="rh-pop" role="status" style={{ display: "flex", flexWrap: "wrap", gap: "clamp(24px, 4vw, 48px)", alignItems: "center", justifyContent: "center", minHeight: "clamp(0px, 48vw, 566px)" }}>
<div style={{ flex: "0 0 clamp(200px, 21vw, 280px)", borderRadius: "28px", overflow: "hidden", background: "#eef7e6", textAlign: "center" }}>
<div style={{ background: "#c4f05b", fontWeight: "600", fontSize: "20px", padding: "12px" }}>{v.calDay}</div>
<div style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "clamp(112px, 13vw, 176px)", lineHeight: "1.12" }}>{v.calDate}</div>
<div style={{ padding: "0 0 20px", fontSize: "18px" }}>{v.calMonth}</div>
</div>
<div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
<h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(36px, 4.4vw, 60px)", lineHeight: "1.04", letterSpacing: "-0.03em" }}>{v.savedTitle}</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "30px" }}>{v.jobName}, {v.timeRange}.<br />{v.savedNote}</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
<button type="button" onClick={v.addCal} style={{ font: "inherit", fontWeight: "600", minHeight: "52px", padding: "0 22px", border: "0", borderRadius: "12px", background: v.calBg, color: v.calInk, cursor: "pointer" }}>{v.calLabel}</button>
<button type="button" onClick={v.reset} style={{ font: "inherit", fontWeight: "600", minHeight: "52px", padding: "0 22px", border: "2px solid #c6d6c9", borderRadius: "12px", background: "#ffffff", color: "#0e2a20", cursor: "pointer" }}>Change the time</button>
</div>
</div>
</div>
</>)}
</div>

<div style={{ flex: "1 1 290px", maxWidth: "340px", margin: "0 auto", boxSizing: "border-box", background: "#06211a", borderRadius: "44px", padding: "12px", boxShadow: "0 28px 60px -20px rgba(10,44,33,0.5)" }}>
<div aria-live="polite" style={{ background: "#ffffff", borderRadius: "33px", minHeight: "520px", boxSizing: "border-box", padding: "20px 16px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "16px", lineHeight: "22px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid #dde8dc" }}>
<span style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#0e3b2c", color: "#c4f05b", display: "grid", placeItems: "center", fontWeight: "600" }}>HS</span>
<span><span style={{ fontWeight: "600" }}>Harpreet</span><br /><span style={{ fontSize: "14px", color: "#46604f" }}>Your texts, as they’ll look</span></span></div>
<div style={{ alignSelf: "flex-end", maxWidth: "86%", background: v.mineBg, border: `2px ${v.mineLine}`, borderRadius: "20px 20px 6px 20px", padding: "10px 14px" }}>Hi Harpreet, can you help with {v.jobText}? {v.shortSlot} works for me.</div>
{v.m0 && (<><p style={{ margin: "0", fontSize: "14px", lineHeight: "20px", color: "#46604f", textAlign: "right" }}>This changes as you pick</p>
<div style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "6px" }}><p style={{ margin: "0 0 4px", fontWeight: "600" }}>Then you’ll get</p>
{v.coming.map((k, i) => (<Fragment key={i}><div style={{ display: "flex", gap: "12px", alignItems: "center", background: "#eef7e6", borderRadius: "16px", padding: "10px 12px" }}><svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#1c6b4c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d={k.icon} /></svg><span><span style={{ fontWeight: "600" }}>{k.title}</span><br /><span style={{ fontSize: "15px", lineHeight: "20px", color: "#46604f" }}>{k.when}</span></span></div></Fragment>))}</div></>)}
{v.sent && (<>
<p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: "20px", color: "#46604f", textAlign: "center" }}>Next, texts like these</p>
{v.examples.map((x, i) => (<div key={i} className="rh-pop" style={{ alignSelf: "flex-start", maxWidth: "86%", background: x.bg, borderRadius: "20px 20px 20px 6px", padding: "10px 14px", fontWeight: x.weight }}>{x.text}</div>))}
</>)}

</div>
</div>
</div>

<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(64px, 8vw, 104px) 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "40px 24px" }}>
{v.trust.map((t, i) => (<Fragment key={i}>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}><svg aria-hidden="true" width="88" height="88" viewBox="0 0 24 24" fill="none" stroke="#1c6b4c" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: "-10px" }}><path d={t.icon} /></svg>
<div><span style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "24px", lineHeight: "30px" }}>{t.title}</span><br /><span style={{ color: "#46604f" }}>{t.note}</span></div></div>
</Fragment>))}
</div>

<div id="after" className="rh-after" style={{ background: "#eef7e6" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(64px, 8vw, 112px) 24px", display: "flex", flexDirection: "column", gap: "48px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(36px, 5vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.035em", textWrap: "balance" }}>What happens after you book</h2>
<div><div className="rh-stage" style={{ display: "flex", flexWrap: "wrap", gap: "32px 56px", alignItems: "stretch" }}>
<div style={{ flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "4px" }}>
{v.steps.map((p, i) => (<Fragment key={i}>
<button className="rh-step" type="button" aria-pressed={p.on} onClick={p.pick} style={{ font: "inherit", textAlign: "left", border: "0", borderRadius: "20px", background: p.bg, color: "#0e2a20", padding: "20px 24px", display: "flex", gap: "20px", cursor: "pointer" }}>
<span style={{ flex: "none", width: "36px", height: "36px", borderRadius: "50%", display: "grid", placeItems: "center", fontWeight: "600", background: p.dot, color: p.dotInk }}>{p.n}</span>
<span><span style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "26px", lineHeight: "34px" }}>{p.title}</span><br /><span style={{ color: "#3b5546" }}>{p.text}</span></span></button>
</Fragment>))}
</div>
<div style={{ flex: "1.2 1 400px", minWidth: "0", boxSizing: "border-box", minHeight: "440px", borderRadius: "32px", overflow: "hidden", transition: "background-color .35s, color .35s", background: v.scene.bg, color: v.scene.ink, padding: "32px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "24px" }}>
<span style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: "1.1", letterSpacing: "-0.02em" }}>{v.scene.when}</span>
<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="rh-scene" style={{ width: "min(100%, 250px)", height: "auto", alignSelf: "center" }}><path d={v.scene.icon} /></svg>
<div style={{ alignSelf: "flex-start", background: "#ffffff", color: "#0e2a20", borderRadius: "20px 20px 20px 6px", padding: "14px 18px", fontSize: "18px", lineHeight: "26px" }}>{v.scene.say}</div>
</div>
</div>
</div></div>
</div>

<div id="fixes" style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(64px, 8vw, 112px) 24px", display: "flex", flexDirection: "column", gap: "40px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(36px, 5vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.035em", textWrap: "balance" }}>Tap what’s broken</h2>
<div className="rh-fixes" style={{ gap: "2px", background: "#d5e3d3", borderRadius: "28px", overflow: "hidden", border: "2px solid #d5e3d3" }}>
{v.jobs.map((f, i) => (<Fragment key={i}>
<a className="rh-fix" href="#book" onClick={f.pick} style={{ background: "#ffffff", color: "#0e2a20", textDecoration: "none", padding: "28px", display: "flex", flexDirection: "column", gap: "28px" }}>
<svg aria-hidden="true" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0e3b2c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"><path d={f.icon} /></svg>
<span><span style={{ fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "28px", lineHeight: "34px" }}>{f.name}</span><br /><span style={{ color: "#46604f" }}>{f.note}</span></span></a>
</Fragment>))}
</div>
</div>

<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px clamp(64px, 8vw, 112px)", display: "flex", flexWrap: "wrap", gap: "40px 72px", alignItems: "center" }}>
<div style={{ flex: "0 1 auto", display: "flex", gap: "16px" }}>
{/* Five different jobs, kept small on purpose. Never enlarge or repeat them. */}
<div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "0px" }}>
<img src="/gallery/worcester-combi-cheltenham.jpg" alt="White Worcester boiler with copper pipes in an old house" style={{ display: "block", width: "clamp(100px, 9.5vw, 132px)", height: "176px", objectFit: "cover", objectPosition: "50% 50%", borderRadius: "16px" }} />
<img src="/gallery/kitchen-tap-install.jpg" alt="Chrome filtered kitchen tap over a sink" style={{ display: "block", width: "clamp(100px, 9.5vw, 132px)", height: "118px", objectFit: "cover", objectPosition: "60% 12%", borderRadius: "16px" }} />
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "32px" }}>
<img src="/gallery/boiler-swap-after.jpg" alt="Baxi boiler in a kitchen with blue tiles" style={{ display: "block", width: "clamp(100px, 9.5vw, 132px)", height: "118px", objectFit: "cover", objectPosition: "50% 40%", borderRadius: "16px" }} />
<img src="/gallery/gledhill-thermal-store.jpg" alt="Gledhill hot water store" style={{ display: "block", width: "clamp(100px, 9.5vw, 132px)", height: "176px", objectFit: "cover", objectPosition: "50% 40%", borderRadius: "16px" }} />
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "72px" }}>
<img src="/gallery/baxi-eco-compact-cupboard.jpg" alt="Baxi boiler fitted inside a kitchen cupboard" style={{ display: "block", width: "clamp(100px, 9.5vw, 132px)", height: "160px", objectFit: "cover", objectPosition: "50% 60%", borderRadius: "16px" }} />
</div>
</div>

</div>
<div style={{ flex: "1 1 380px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px" }}>
<p style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(32px, 4.2vw, 52px)", lineHeight: "1.06", letterSpacing: "-0.03em", textWrap: "balance" }}>“He came out for the emergency call out really quickly.”</p>
<p style={{ margin: "0", color: "#46604f" }}>Noor Khan, Google review. Photos from Harpreet’s own jobs.</p>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px 40px", paddingTop: "12px" }}><p style={{ margin: "0" }}>“Very polite, highly skilled and extremely punctual.”<br /><span style={{ color: "#46604f" }}>Paul Biernat</span></p><p style={{ margin: "0" }}>“A brilliant plumber who always takes his time.”<br /><span style={{ color: "#46604f" }}>Arjan Marway</span></p></div>
</div>
</div>

<div style={{ background: "#eef7e6" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(64px, 8vw, 112px) 24px", display: "flex", flexWrap: "wrap", gap: "32px 72px" }}><h2 style={{ flex: "1 1 300px", margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(36px, 5vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.035em", textWrap: "balance" }}>Before you book</h2><div style={{ flex: "1.7 1 440px", minWidth: "0" }}><details className="rh-q" style={{ borderBottom: "1px solid #c6d6c9" }}><summary style={{ cursor: "pointer", padding: "22px 0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "24px", lineHeight: "32px" }}>Can he come today?</summary><p style={{ margin: "0", padding: "0 0 24px", maxWidth: "38em", color: "#3b5546" }}>For burst pipes, no water and other urgent jobs, call him. He offers same-day call-outs, day and night.</p></details><details className="rh-q" style={{ borderBottom: "1px solid #c6d6c9" }}><summary style={{ cursor: "pointer", padding: "22px 0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "24px", lineHeight: "32px" }}>Is he qualified and insured?</summary><p style={{ margin: "0", padding: "0 0 24px", maxWidth: "38em", color: "#3b5546" }}>Yes. He’s Gas Safe registered, number 658223, and fully insured.</p></details><details className="rh-q" style={{ borderBottom: "1px solid #c6d6c9" }}><summary style={{ cursor: "pointer", padding: "22px 0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "24px", lineHeight: "32px" }}>Does he cover my area?</summary><p style={{ margin: "0", padding: "0 0 24px", maxWidth: "38em", color: "#3b5546" }}>He covers Smethwick, Birmingham, West Bromwich, Oldbury, Edgbaston and Sandwell. Not sure? Just call and ask.</p></details><details className="rh-q" style={{ borderBottom: "1px solid #c6d6c9" }}><summary style={{ cursor: "pointer", padding: "22px 0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "600", fontSize: "24px", lineHeight: "32px" }}>How do I pay?</summary><p style={{ margin: "0", padding: "0 0 24px", maxWidth: "38em", color: "#3b5546" }}>Cash or bank transfer. Quotes are free, and you agree the price before he starts.</p></details></div></div>
</div>

<div style={{ background: "#0e3b2c", color: "#f2ffe6" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(56px, 7vw, 96px) 24px 32px", display: "flex", flexDirection: "column", gap: "64px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "32px 56px", alignItems: "center" }}>
<svg aria-hidden="true" width="168" height="168" viewBox="0 0 24 24" fill="none" stroke="#c4f05b" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d={v.phoneIcon} /></svg>
<div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px", alignItems: "flex-start" }}>
<h2 style={{ margin: "0", fontFamily: "var(--rh-display), sans-serif", fontWeight: "500", fontSize: "clamp(36px, 5vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.035em", textWrap: "balance" }}>Water everywhere? Skip the calendar.</h2>
<a href="tel:07857873515" style={{ background: "#c4f05b", color: "#0e3b2c", fontWeight: "600", fontSize: "22px", textDecoration: "none", padding: "18px 28px", borderRadius: "16px" }}>Call 07857 873515</a>
</div>
</div>
<div style={{ borderTop: "1px solid #2f5c4b", paddingTop: "24px", display: "flex", flexWrap: "wrap", gap: "8px 32px", color: "#c0d9cb" }}><span style={{ marginRight: "auto" }}>Smethwick, Birmingham, West Bromwich, Oldbury &amp; Edgbaston</span><span>Gas Safe 658223</span></div>
</div>
</div>
<div className="rh-mbar" style={{ position: "sticky", bottom: "0", background: "#ffffff", padding: "12px 16px", gap: "12px", borderTop: "1px solid #d5e3d3" }}>
<a href="tel:07857873515" style={{ flex: "1", textAlign: "center", fontWeight: "600", textDecoration: "none", padding: "13px", borderRadius: "12px", border: "2px solid #0e3b2c" }}>Call</a>
<a href="#book" style={{ flex: "1", textAlign: "center", fontWeight: "600", textDecoration: "none", padding: "13px", borderRadius: "12px", border: "2px solid #c4f05b", background: "#c4f05b" }}>Book</a>
</div>
</div>
  );
}
