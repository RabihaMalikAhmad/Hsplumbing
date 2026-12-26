"use client";

import { useState } from "react";
import { Icon, IconName } from "./icons";

const STEPS: { title: string; body: string; icon: IconName; panelTitle: string; panelText: string }[] = [
  {
    title: "You pick a time",
    body: "Choose from the times Harpreet has free.",
    icon: "calendar-check",
    panelTitle: "Today",
    panelText: "Tuesday 5 January, 10 am to 12 pm, please.",
  },
  {
    title: "Harpreet says yes",
    body: "He reads your request and texts you back. It's booked once he does.",
    icon: "check",
    panelTitle: "His yes",
    panelText: "Yes, that works. You're booked for Tuesday, 10 am to 12 pm.",
  },
  {
    title: "He's on his way",
    body: "You get a text when he sets off.",
    icon: "van",
    panelTitle: "On his way",
    panelText: "On my way to you now.",
  },
  {
    title: "Price first, then the fix",
    body: "He tells you the price before any work starts. Pay by cash or bank transfer.",
    icon: "pound",
    panelTitle: "Price first",
    panelText: "Agreed before he starts — no surprises.",
  },
];

export function StepsPanel() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <div className="steps-panel">
      <div className="steps-list">
        {STEPS.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={`step-item${active === i ? " is-active" : ""}`}
            onClick={() => setActive(i)}
            aria-pressed={active === i}
          >
            <span className="step-num">{i + 1}</span>
            <span>
              <strong>{s.title}</strong>
              <p>{s.body}</p>
            </span>
          </button>
        ))}
      </div>
      <div className="steps-today">
        <h3>{step.panelTitle}</h3>
        <Icon name={step.icon} size={200} strokeWidth={1.1} />
        <div className="steps-today-pill">{step.panelText}</div>
      </div>
    </div>
  );
}
