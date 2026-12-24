"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import WeddingRenderer, {
  type WeddingConfiguration,
} from "./WeddingRenderer";

export type EnvelopeConfiguration = {
  templateId?: string;
  envelopeColor?: string;
  initials?: string;
  openingAnimation?: string;
  transitionSpeed?: "slow" | "medium" | "fast";
  reducedMotion?: boolean;
  soundEnabled?: boolean;
};

export default function EnvelopeOpening({
  configuration,
  envelope,
  replayKey = 0,
  rsvpEndpoint,
  rsvpMode = "production",
}: {
  configuration: WeddingConfiguration;
  envelope?: EnvelopeConfiguration | null;
  replayKey?: number;
  rsvpEndpoint?: string;
  rsvpMode?: "preview" | "production";
}) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState("ATTENDING");
  const [attendeeCount, setAttendeeCount] = useState(1);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState("");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const replayButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setOpened(false);
    setOpening(false);
  }, [replayKey]);

  useEffect(() => {
    if (opened) {
      replayButtonRef.current?.focus();
    } else {
      openButtonRef.current?.focus();
    }
  }, [opened, replayKey]);

  useEffect(() => {
    if (!opening) return;
    const duration = envelope?.reducedMotion || prefersReducedMotion
      ? 0
      : envelope?.transitionSpeed === "slow"
        ? 1100
        : envelope?.transitionSpeed === "fast"
          ? 450
          : 900;
    const timeout = window.setTimeout(() => setOpened(true), duration);
    return () => window.clearTimeout(timeout);
  }, [opening, envelope, prefersReducedMotion]);

  async function submitRSVP(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rsvpEndpoint || !consentAccepted) {
      setRsvpStatus("Please provide your details and consent.");
      return;
    }
    setRsvpStatus("Submitting...");
    try {
      const response = await fetch(rsvpEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          attendanceStatus,
          attendeeCount,
          consentAccepted,
        }),
      });
      if (!response.ok) throw new Error("RSVP rejected");
      setRsvpStatus(rsvpMode === "preview" ? "Test RSVP saved only in preview" : "RSVP submitted");
    } catch {
      setRsvpStatus("RSVP could not be submitted. Please try again.");
    }
  }

  const speed = envelope?.reducedMotion || prefersReducedMotion
    ? "reduced"
    : envelope?.transitionSpeed ?? "medium";
  const templateId = envelope?.templateId ?? "champagne-luxury";
  const templateColors: Record<string, string> = {
    "champagne-luxury": "#C7A86A",
    "classic-ivory": "#EEE6D3",
    "romantic-pink": "#DBA2AA",
    "floral-garden": "#8F9E78",
    "modern-minimal": "#D8D8D4",
    "royal-gold": "#B89A55",
    "chinese-red": "#B52A32",
    "premium-black": "#252525",
  };
  const color = envelope?.envelopeColor ?? templateColors[templateId] ?? "#C7A86A";
  const openingAnimation =
    envelope?.openingAnimation ??
    (templateId === "modern-minimal" || templateId === "premium-black"
      ? "fold-slide"
      : "flap-reveal");

  if (opened) {
    return (
      <div className={`invitation-reveal speed-${speed}`}>
        <button
          type="button"
          className="replay-button"
          ref={replayButtonRef}
          onClick={() => {
            setOpened(false);
            setOpening(false);
          }}
        >
          Replay envelope
        </button>
        <WeddingRenderer configuration={configuration} />
        {rsvpEndpoint ? (
          <form className="rsvp-form" onSubmit={submitRSVP}>
            <h2>RSVP</h2>
            <label>
              Guest name
              <input
                required
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
              />
            </label>
            <label>
              Attendance
              <select
                value={attendanceStatus}
                onChange={(event) => setAttendanceStatus(event.target.value)}
              >
                <option value="ATTENDING">Attending</option>
                <option value="NOT_ATTENDING">Not Attending</option>
                <option value="MAYBE">Maybe / Pending</option>
              </select>
            </label>
            <label>
              Number of attendees
              <input
                type="number"
                min={1}
                max={20}
                value={attendeeCount}
                onChange={(event) => setAttendeeCount(Number(event.target.value))}
              />
            </label>
            <label className="consent-row">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(event) => setConsentAccepted(event.target.checked)}
              />
              I consent to use of my RSVP details for wedding planning.
            </label>
            <button type="submit" className="open-envelope">Submit RSVP</button>
            <p role="status">{rsvpStatus}</p>
          </form>
        ) : null}
      </div>
    );
  }

  return (
    <section
      className={`envelope-stage speed-${speed} template-${templateId} animation-${openingAnimation}${opening ? " is-opening" : ""}`}
      aria-label="Wedding invitation envelope"
    >
      <p className="eyebrow">Wedding Invitation</p>
      <div
        className="envelope"
        style={{ "--envelope-color": color } as CSSProperties}
      >
        <div className="envelope-flap" />
        <div className="envelope-monogram">
          {envelope?.initials ??
            `${configuration.couple?.brideName?.[0] ?? "B"}${configuration.couple?.groomName?.[0] ?? "G"}`}
        </div>
      </div>
      <p>
        {configuration.couple?.brideName ?? "Bride"} &amp;{" "}
        {configuration.couple?.groomName ?? "Groom"}
      </p>
      <button
        type="button"
        className="open-envelope"
        ref={openButtonRef}
        onClick={() => setOpening(true)}
        disabled={opening}
        aria-label="Open wedding invitation"
      >
        OPEN
      </button>
      {envelope?.soundEnabled ? (
        <p className="sound-note">Sound will play after opening</p>
      ) : null}
    </section>
  );
}
