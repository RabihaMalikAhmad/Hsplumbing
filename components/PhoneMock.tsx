"use client";

import { Icon } from "./icons";

export function PhoneMock({
  jobLabel,
  dayLabel,
  timeLabel,
  sent,
}: {
  jobLabel: string;
  dayLabel: string | null;
  timeLabel: string | null;
  sent: boolean;
}) {
  const hasSlot = Boolean(dayLabel && timeLabel);
  const liveMessage = hasSlot
    ? `Hi Harpreet, can you help with ${jobLabel.toLowerCase()}? ${dayLabel}, ${timeLabel} works for me.`
    : `Hi Harpreet, can you help with ${jobLabel.toLowerCase()}?`;

  return (
    <div className="phone-mock">
      <div className="phone-mock-head">
        <div className="phone-mock-avatar">HS</div>
        <div>
          <strong>Harpreet</strong>
          <div className="phone-mock-sub">Your texts, as they&apos;ll look</div>
        </div>
      </div>

      <div className="phone-mock-thread">
        <div className="bubble bubble-out">{liveMessage}</div>
        {!sent && <div className="phone-mock-hint">This changes as you pick</div>}

        {sent && (
          <>
            <div className="phone-mock-divider">What you&apos;ll get next</div>
            <div className="bubble bubble-example">
              <span className="example-tag">Example</span>
              Yes, that works. You&apos;re booked for {dayLabel}, {timeLabel}.
            </div>
            <div className="bubble bubble-example">
              <span className="example-tag">Example</span>
              Just a reminder, I&apos;m with you tomorrow, {timeLabel}.
            </div>
            <div className="bubble bubble-example">
              <span className="example-tag">Example</span>
              On my way to you now.
            </div>
          </>
        )}
      </div>

      {!sent && (
        <div className="phone-mock-next">
          <div className="phone-mock-next-title">Then you&apos;ll get</div>
          <div className="phone-mock-next-item">
            <Icon name="check" size={20} />
            <div>
              <strong>His yes</strong>
              <div>Once he&apos;s seen it</div>
            </div>
          </div>
          <div className="phone-mock-next-item">
            <Icon name="clock" size={20} />
            <div>
              <strong>A reminder</strong>
              <div>The day before</div>
            </div>
          </div>
          <div className="phone-mock-next-item">
            <Icon name="van" size={20} />
            <div>
              <strong>On my way</strong>
              <div>When he sets off</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
