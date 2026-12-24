"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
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
}: {
  configuration: WeddingConfiguration;
  envelope?: EnvelopeConfiguration | null;
  replayKey?: number;
}) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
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
