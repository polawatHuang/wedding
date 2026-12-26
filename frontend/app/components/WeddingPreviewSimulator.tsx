"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import EnvelopeOpening, { type EnvelopeConfiguration } from "./EnvelopeOpening";
import WeddingRenderer, { type WeddingConfiguration } from "./WeddingRenderer";

type PreviewDevice = "mobile" | "tablet" | "desktop";
type MobilePreset = "iphone" | "android" | "custom";
type PreviewExperience = "editor" | "guest";

function isMobilePreset(value: string): value is MobilePreset {
  return value === "iphone" || value === "android" || value === "custom";
}

type PreviewVersion = {
  id: string;
  createdAt: string;
};

export default function WeddingPreviewSimulator({
  configuration,
  envelope,
  rsvpEndpoint,
  versions,
  selectedVersionId,
  onSelectVersion,
  onRestoreVersion,
}: {
  configuration: WeddingConfiguration;
  envelope: EnvelopeConfiguration;
  rsvpEndpoint?: string;
  versions: PreviewVersion[];
  selectedVersionId: string;
  onSelectVersion: (versionId: string) => void;
  onRestoreVersion: (versionId: string) => void;
}) {
  const [device, setDevice] = useState<PreviewDevice>("mobile");
  const [mobilePreset, setMobilePreset] = useState<MobilePreset>("iphone");
  const [customWidth, setCustomWidth] = useState(390);
  const [experience, setExperience] = useState<PreviewExperience>("editor");
  const [fullscreenError, setFullscreenError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const previewFrameRef = useRef<HTMLDivElement>(null);
  const viewportWidth =
    device === "mobile"
      ? mobilePreset === "iphone"
        ? 390
        : mobilePreset === "android"
          ? 360
          : customWidth
      : device === "tablet"
        ? 768
        : 1280;

  useEffect(() => {
    const updateFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === previewFrameRef.current);
    };
    document.addEventListener("fullscreenchange", updateFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", updateFullscreenState);
  }, []);

  async function toggleFullscreen() {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if (previewFrameRef.current?.requestFullscreen) {
        await previewFrameRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        setFullscreenError(
          "Fullscreen preview is not available in this browser.",
        );
      }
    } catch {
      setFullscreenError("Fullscreen preview could not be opened.");
    }
  }

  async function exitFullscreen() {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullscreen(false);
    } catch {
      setFullscreenError("Fullscreen preview could not be closed.");
    }
  }

  return (
    <section
      className="preview-simulator"
      aria-label="Wedding preview simulator"
    >
      <div className="preview-simulator-heading">
        <div>
          <p className="eyebrow">Live preview</p>
          <h2>Guest experience</h2>
        </div>
        <div className="preview-device-controls" aria-label="Preview size">
          {(["mobile", "tablet", "desktop"] as const).map((mode) => (
            <button
              aria-label={`${mode[0].toUpperCase()}${mode.slice(1)} preview`}
              aria-pressed={device === mode}
              key={mode}
              onClick={() => setDevice(mode)}
              type="button"
            >
              {mode[0].toUpperCase()}
              {mode.slice(1)}
            </button>
          ))}
          <button
            aria-pressed={experience === "editor"}
            onClick={() => setExperience("editor")}
            type="button"
          >
            Editor preview
          </button>
          <button
            aria-pressed={experience === "guest"}
            onClick={() => setExperience("guest")}
            type="button"
          >
            ทดลองเข้าชมในมุมมองของแขก
          </button>
          <button
            aria-pressed={isFullscreen}
            onClick={() => void toggleFullscreen()}
            type="button"
          >
            {isFullscreen ? "Exit fullscreen preview" : "Fullscreen preview"}
          </button>
          <button onClick={() => setRefreshKey((key) => key + 1)} type="button">
            Refresh preview
          </button>
        </div>
      </div>
      {device === "mobile" ? (
        <div className="preview-mobile-settings">
          <label>
            Mobile device preset
            <select
              value={mobilePreset}
              onChange={(event) => {
                if (isMobilePreset(event.target.value)) {
                  setMobilePreset(event.target.value);
                }
              }}
            >
              <option value="iphone">iPhone-style</option>
              <option value="android">Android-style</option>
              <option value="custom">Custom viewport</option>
            </select>
          </label>
          {mobilePreset === "custom" ? (
            <label>
              Custom viewport width (px)
              <input
                type="number"
                min={320}
                max={1920}
                value={customWidth}
                onChange={(event) =>
                  setCustomWidth(
                    Math.min(1920, Math.max(320, Number(event.target.value))),
                  )
                }
              />
            </label>
          ) : null}
        </div>
      ) : null}
      <div className="preview-frame" ref={previewFrameRef}>
        <button
          className="preview-fullscreen-exit"
          onClick={() => void exitFullscreen()}
          type="button"
        >
          Exit fullscreen preview
        </button>
        <div
          className="preview-canvas"
          data-device={device}
          data-mobile-preset={device === "mobile" ? mobilePreset : undefined}
          data-testid="preview-canvas"
          style={{ "--preview-width": `${viewportWidth}px` } as CSSProperties}
        >
          {experience === "guest" ? (
            <EnvelopeOpening
              key={refreshKey}
              configuration={configuration}
              envelope={envelope}
              rsvpEndpoint={rsvpEndpoint}
              rsvpMode="preview"
            />
          ) : (
            <WeddingRenderer configuration={configuration} />
          )}
        </div>
      </div>
      {fullscreenError ? <p role="alert">{fullscreenError}</p> : null}
      <div className="preview-history">
        <label htmlFor="preview-version">Preview history</label>
        <select
          id="preview-version"
          value={selectedVersionId}
          onChange={(event) => onSelectVersion(event.target.value)}
        >
          <option value="">Select a saved preview</option>
          {versions.map((version) => (
            <option key={version.id} value={version.id}>
              {new Date(version.createdAt).toLocaleString()}
            </option>
          ))}
        </select>
        <button
          disabled={!selectedVersionId}
          onClick={() => onRestoreVersion(selectedVersionId)}
          type="button"
        >
          Restore selected version
        </button>
      </div>
    </section>
  );
}
