type IconName =
  | "tap"
  | "boiler"
  | "heating"
  | "blockage"
  | "bathroom"
  | "spanner"
  | "shield"
  | "star"
  | "clock"
  | "pound"
  | "calendar-check"
  | "chat"
  | "van"
  | "phone"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "close";

const paths: Record<IconName, React.ReactNode> = {
  tap: (
    <>
      <path d="M4 10V6a2 2 0 012-2h4a2 2 0 012 2v4" />
      <path d="M12 8h5a2 2 0 012 2v1.5a2 2 0 01-2 2h-1.5" />
      <rect x="3" y="10" width="12" height="4" rx="1.3" />
      <path d="M9 14v2a4 4 0 01-4 4" />
      <circle cx="5.3" cy="21.3" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  boiler: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.2" />
      <path d="M12 7.5s1.6 1.7 1.6 3a1.6 1.6 0 01-3.2 0c0-1.3 1.6-3 1.6-3z" />
      <path d="M8.5 16h7" />
      <path d="M8.5 18.3h4" />
    </>
  ),
  heating: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <path d="M8 5v14M12 5v14M16 5v14" />
    </>
  ),
  blockage: (
    <>
      <path d="M12 3v5" />
      <path d="M6 8h12l-1 2.3a5 5 0 01-10 0L6 8z" />
      <path d="M8.3 21l1-6.5M15.7 21l-1-6.5" />
    </>
  ),
  bathroom: (
    <>
      <path d="M9 4v3.2" />
      <path d="M9 4a2 2 0 012 2" />
      <path d="M4 12V8a2 2 0 012-2" />
      <path d="M3 12h18v1a7 7 0 01-7 7H10a7 7 0 01-7-7v-1z" />
      <path d="M6 20l-.6 2M18 20l.6 2" />
    </>
  ),
  spanner: (
    <>
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.3-3.3a4 4 0 01-5.4 5.4L6.3 20.7a1.4 1.4 0 01-2-2L13.6 9.4a4 4 0 015.4-5.4l-3.3 3.3z" />
    </>
  ),
  shield: <path d="M12 2l8 4v6c0 4.9-3.4 8.4-8 10-4.6-1.6-8-5.1-8-10V6l8-4z" />,
  star: <path d="M12 3l2.6 5.9 6.4.6-4.8 4.3 1.5 6.2L12 16.9 6.3 20l1.5-6.2L3 9.5l6.4-.6L12 3z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  pound: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 16.5h5M9.5 16.5c1.5 0 1.9-.8 1.9-1.8 0-.4-.1-.8-.2-1.2M9 13.5h3.3M10.9 13.5c-.6-1.1-.9-1.9-.9-2.8 0-1.5 1.1-2.7 2.6-2.7 1 0 1.7.4 2.2 1" />
    </>
  ),
  "calendar-check": (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="M8.5 15l2 2 4.5-4.5" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H9l-4.5 3.5V17H4a1 1 0 01-1-1V6a1 1 0 011-1z" />
      <path d="M8 10h8M8 13h5" />
    </>
  ),
  van: (
    <>
      <path d="M2 16V8a1 1 0 011-1h10v9" />
      <path d="M13 10h4.5l3.5 3.5V16h-2" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
      <path d="M2 16h2.2M15.2 17.5h-5.4" />
    </>
  ),
  phone: (
    <path
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1L6.6 10.8z"
      fill="currentColor"
      stroke="none"
    />
  ),
  check: <path d="M20 6L9 17l-5-5" />,
  "chevron-left": <path d="M15 18l-6-6 6-6" />,
  "chevron-right": <path d="M9 18l6-6-6-6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

export function Icon({
  name,
  size = 24,
  strokeWidth = 1.6,
  className,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const filled = name === "phone";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export type { IconName };
