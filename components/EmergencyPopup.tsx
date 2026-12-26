"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function EmergencyPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("emergency-popup-dismissed")) return;
    const timer = setTimeout(() => setVisible(true), 10000);
    return () => clearTimeout(timer);
  }, []);

  function dismiss() {
    setVisible(false);
    sessionStorage.setItem("emergency-popup-dismissed", "1");
  }

  if (!visible) return null;

  return (
    <div className="emergency-popup" role="dialog" aria-label="Emergency call-out">
      <button type="button" className="emergency-popup-close" onClick={dismiss} aria-label="Close">
        <Icon name="close" size={18} />
      </button>
      <Icon name="phone" size={28} className="emergency-popup-icon" />
      <p>Water everywhere? Skip the booking — call now.</p>
      <a className="btn-primary" href="tel:07857873515" onClick={dismiss}>
        Call 07857 873515
      </a>
    </div>
  );
}
