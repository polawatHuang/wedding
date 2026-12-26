"use client";

import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useRef, useState } from "react";

type ApiRequest = (
  path: string,
  method?: string,
  body?: object,
) => Promise<unknown>;

type CheckInGuest = {
  id: string;
  name: string;
  alreadyCheckedIn: boolean;
};

type CheckInStats = {
  totalGuests: number;
  checkedIn: number;
  checkedInGuests: number;
  pending: number;
  duplicatesRejected: number;
  overrides: number;
};

type VerifiedInvitation = {
  guestId: string;
  guestName: string;
  alreadyCheckedIn: boolean;
};

type QrInvitation = {
  guestName: string;
  token: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStats(value: unknown): CheckInStats {
  if (
    !isRecord(value) ||
    ![
      "totalGuests",
      "checkedIn",
      "checkedInGuests",
      "pending",
      "duplicatesRejected",
      "overrides",
    ].every(
      (key) => typeof value[key] === "number" && Number.isFinite(value[key]),
    )
  ) {
    throw new Error("Check-in statistics were invalid.");
  }
  return value as CheckInStats;
}

function parseGuests(value: unknown): CheckInGuest[] {
  if (!isRecord(value) || !Array.isArray(value.guests)) {
    throw new Error("Guest search returned an invalid response.");
  }
  return value.guests.map((guest) => {
    if (
      !isRecord(guest) ||
      typeof guest.id !== "string" ||
      typeof guest.name !== "string" ||
      typeof guest.alreadyCheckedIn !== "boolean"
    ) {
      throw new Error("Guest search returned an invalid guest.");
    }
    return {
      id: guest.id,
      name: guest.name,
      alreadyCheckedIn: guest.alreadyCheckedIn,
    };
  });
}

function parseInvitation(value: unknown): VerifiedInvitation {
  if (
    !isRecord(value) ||
    typeof value.guestId !== "string" ||
    typeof value.guestName !== "string" ||
    typeof value.alreadyCheckedIn !== "boolean"
  ) {
    throw new Error("Invitation validation returned an invalid response.");
  }
  return {
    guestId: value.guestId,
    guestName: value.guestName,
    alreadyCheckedIn: value.alreadyCheckedIn,
  };
}

function getSessionToken(): string | null {
  const cookie = document.cookie
    .split("; ")
    .find((value) => value.startsWith("wedding_session="));
  return cookie
    ? decodeURIComponent(cookie.slice("wedding_session=".length))
    : null;
}

function canOverrideCheckIn(token: string | null): boolean {
  if (!token) return false;
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return false;
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { role?: unknown };
    return payload.role === "TENANT_OWNER" || payload.role === "PLATFORM_ADMIN";
  } catch {
    return false;
  }
}

export default function CheckInPanel({ request }: { request: ApiRequest }) {
  const [stats, setStats] = useState<CheckInStats>({
    totalGuests: 0,
    checkedIn: 0,
    checkedInGuests: 0,
    pending: 0,
    duplicatesRejected: 0,
    overrides: 0,
  });
  const [updateMode, setUpdateMode] = useState("Connecting");
  const [statsError, setStatsError] = useState("");
  const [search, setSearch] = useState("");
  const [guests, setGuests] = useState<CheckInGuest[]>([]);
  const [searchError, setSearchError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [checkInError, setCheckInError] = useState("");
  const [checkInStatus, setCheckInStatus] = useState("");
  const [qrToken, setQrToken] = useState("");
  const [qrInvitation, setQrInvitation] = useState<QrInvitation | null>(null);
  const [verifiedInvitation, setVerifiedInvitation] =
    useState<VerifiedInvitation | null>(null);
  const [overrideReason, setOverrideReason] = useState("");
  const [overrideAvailable, setOverrideAvailable] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerControlsRef = useRef<{ stop: () => void } | null>(null);
  const scanCompletedRef = useRef(false);

  const refreshStats = useCallback(async () => {
    try {
      const response = await request(
        "/api/v1/projects/project-1/checkin/stats",
      );
      setStats(parseStats(response));
      setStatsError("");
    } catch {
      setStatsError("Check-in statistics could not be loaded.");
    }
  }, [request]);

  useEffect(() => {
    let stopped = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let pollingTimer: ReturnType<typeof setInterval> | undefined;
    let socket: WebSocket | undefined;
    let reconnectDelay = 1000;

    const startPolling = () => {
      if (!pollingTimer) {
        pollingTimer = setInterval(() => void refreshStats(), 15000);
      }
    };

    const connect = () => {
      if (stopped) return;
      let token: string | null;
      try {
        token = getSessionToken();
      } catch {
        token = null;
        setStatsError("The sign-in session could not be read.");
      }
      if (!token) {
        setUpdateMode("Polling updates");
        startPolling();
        return;
      }

      const socketBase = apiBaseUrl.replace(/^http/, "ws").replace(/\/$/, "");
      socket = new WebSocket(`${socketBase}/api/v1/projects/project-1/live`);
      socket.onopen = () => {
        if (stopped) return;
        socket?.send(JSON.stringify({ type: "authenticate", token }));
        reconnectDelay = 1000;
        startPolling();
      };
      socket.onmessage = (event) => {
        let message: unknown;
        try {
          message = JSON.parse(String(event.data));
        } catch {
          setStatsError("A live dashboard update could not be read.");
          return;
        }
        if (isRecord(message) && message.type === "authenticated") {
          setUpdateMode("Live updates");
          if (pollingTimer) {
            clearInterval(pollingTimer);
            pollingTimer = undefined;
          }
        } else if (
          isRecord(message) &&
          ["checkin-updated", "guest-updated", "rsvp-updated"].includes(
            String(message.type),
          )
        ) {
          void refreshStats();
        }
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        if (stopped) return;
        setUpdateMode("Polling updates");
        startPolling();
        reconnectTimer = setTimeout(connect, reconnectDelay);
        reconnectDelay = Math.min(reconnectDelay * 2, 30000);
      };
    };

    void refreshStats();
    connect();
    return () => {
      stopped = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pollingTimer) clearInterval(pollingTimer);
      socket?.close();
    };
  }, [refreshStats]);

  useEffect(
    () => () => {
      scannerControlsRef.current?.stop();
    },
    [],
  );

  async function searchGuests() {
    setSearchError("");
    setCameraError("");
    setCheckInError("");
    setIsBusy(true);
    try {
      const query = new URLSearchParams({ search: search.trim() });
      const response = await request(
        `/api/v1/projects/project-1/checkin/guests?${query.toString()}`,
      );
      setGuests(parseGuests(response));
    } catch {
      setSearchError("Guests could not be searched. Try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function createInvitation(guest: CheckInGuest) {
    setCheckInError("");
    setIsBusy(true);
    try {
      const response = await request(
        `/api/v1/projects/project-1/guests/${encodeURIComponent(guest.id)}/invitation`,
        "POST",
      );
      if (!isRecord(response) || typeof response.qrToken !== "string") {
        throw new Error("Invitation response did not contain a QR token.");
      }
      setQrInvitation({ guestName: guest.name, token: response.qrToken });
      setQrToken(response.qrToken);
    } catch {
      setCheckInError("A QR invitation could not be created.");
    } finally {
      setIsBusy(false);
    }
  }

  async function validateInvitation(token = qrToken) {
    setCheckInError("");
    setCheckInStatus("");
    setVerifiedInvitation(null);
    setIsBusy(true);
    try {
      const response = await request(
        "/api/v1/public/checkin/validate",
        "POST",
        { qrToken: token.trim() },
      );
      const invitation = parseInvitation(response);
      setVerifiedInvitation(invitation);
      setOverrideAvailable(canOverrideCheckIn(getSessionToken()));
      setCheckInStatus(
        invitation.alreadyCheckedIn
          ? `Guest already checked in: ${invitation.guestName}`
          : `Invitation verified for ${invitation.guestName}`,
      );
    } catch {
      setCheckInError("Invitation could not be verified. Check the QR token.");
    } finally {
      setIsBusy(false);
    }
  }

  async function confirmCheckIn(override = false) {
    if (!verifiedInvitation) return;
    setCheckInError("");
    setIsBusy(true);
    try {
      const response = await request(
        "/api/v1/projects/project-1/checkin",
        "POST",
        {
          guestId: verifiedInvitation.guestId,
          ...(qrToken.trim() ? { qrToken: qrToken.trim() } : {}),
          ...(override
            ? { override: true, overrideReason: overrideReason.trim() }
            : {}),
        },
      );
      if (!isRecord(response) || response.status !== "CHECKED_IN") {
        throw new Error("Check-in could not be confirmed.");
      }
      setCheckInStatus(
        override
          ? `Check-in override recorded for ${verifiedInvitation.guestName}`
          : `Guest checked in: ${verifiedInvitation.guestName}`,
      );
      setVerifiedInvitation(null);
      setOverrideReason("");
      setOverrideAvailable(false);
      await refreshStats();
    } catch (error) {
      if (error instanceof Error && error.message.includes("409")) {
        setCheckInError("Guest has already checked in.");
        setVerifiedInvitation((current) =>
          current ? { ...current, alreadyCheckedIn: true } : current,
        );
        setOverrideAvailable(canOverrideCheckIn(getSessionToken()));
      } else {
        setCheckInError("Check-in could not be confirmed. Try again.");
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function manuallyCheckIn(guest: CheckInGuest) {
    setVerifiedInvitation({
      guestId: guest.id,
      guestName: guest.name,
      alreadyCheckedIn: guest.alreadyCheckedIn,
    });
    setQrToken("");
    setCheckInError("");
    setCheckInStatus("");
    setOverrideAvailable(canOverrideCheckIn(getSessionToken()));
    setIsBusy(true);
    try {
      const response = await request(
        "/api/v1/projects/project-1/checkin",
        "POST",
        { guestId: guest.id },
      );
      if (!isRecord(response) || response.status !== "CHECKED_IN") {
        throw new Error("Check-in could not be confirmed.");
      }
      setCheckInStatus(`Guest checked in: ${guest.name}`);
      setVerifiedInvitation(null);
      setOverrideAvailable(false);
      await refreshStats();
    } catch (error) {
      if (error instanceof Error && error.message.includes("409")) {
        setCheckInError("Guest has already checked in.");
        setVerifiedInvitation((current) =>
          current ? { ...current, alreadyCheckedIn: true } : current,
        );
        setOverrideAvailable(canOverrideCheckIn(getSessionToken()));
      } else {
        setCheckInError("Manual check-in could not be confirmed.");
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function startCameraScan() {
    setCameraError("");
    scannerControlsRef.current?.stop();
    scanCompletedRef.current = false;
    const video = videoRef.current;
    if (!video) return;
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromVideoDevice(
        undefined,
        video,
        (result) => {
          if (!result || scanCompletedRef.current) return;
          scanCompletedRef.current = true;
          scannerControlsRef.current?.stop();
          setIsScanning(false);
          const token = result.getText();
          setQrToken(token);
          void validateInvitation(token);
        },
      );
      scannerControlsRef.current = controls;
      if (scanCompletedRef.current) {
        controls.stop();
      } else {
        setIsScanning(true);
      }
    } catch (error) {
      setIsScanning(false);
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setCameraError(
          "Camera access was denied. Search by name or enter the QR token manually.",
        );
      } else {
        setCameraError(
          "The camera could not be started. Search by name or enter the QR token manually.",
        );
      }
    }
  }

  return (
    <section className="checkin-panel" aria-labelledby="checkin-title">
      <div className="checkin-heading">
        <div>
          <p className="eyebrow">Wedding day</p>
          <h2 id="checkin-title">Guest check-in</h2>
        </div>
        <span
          className="checkin-update-mode"
          role="status"
          aria-label="Dashboard update mode"
        >
          {updateMode}
        </span>
      </div>

      <div className="checkin-stats" aria-label="Guest check-in statistics">
        <article>
          <span>Checked in</span>
          <strong data-testid="checked-in-guests">
            {stats.checkedInGuests}
          </strong>
        </article>
        <article>
          <span>Total guests</span>
          <strong>{stats.totalGuests}</strong>
        </article>
        <article>
          <span>Pending</span>
          <strong>{stats.pending}</strong>
        </article>
      </div>
      {statsError ? (
        <p className="checkin-error" role="alert">
          {statsError}
        </p>
      ) : null}

      <div className="checkin-tools">
        <div className="checkin-camera">
          <video
            ref={videoRef}
            className={
              isScanning ? "checkin-video is-scanning" : "checkin-video"
            }
            aria-label="Camera QR scanner"
            muted
            playsInline
          />
          <button type="button" onClick={() => void startCameraScan()}>
            {isScanning ? "Scanning…" : "Start camera scan"}
          </button>
          {cameraError ? (
            <p className="checkin-error" role="alert">
              {cameraError}
            </p>
          ) : null}
        </div>

        <form
          className="checkin-search"
          onSubmit={(event) => {
            event.preventDefault();
            void searchGuests();
          }}
        >
          <label htmlFor="checkin-search">Search check-in guests</label>
          <input
            id="checkin-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoComplete="off"
          />
          <button type="submit" disabled={isBusy || !search.trim()}>
            Search by name
          </button>
          {searchError ? (
            <p className="checkin-error" role="alert">
              {searchError}
            </p>
          ) : null}
          <div className="checkin-results">
            {guests.map((guest) => (
              <article key={guest.id} className="checkin-result">
                <div>
                  <strong>{guest.name}</strong>
                  <span>
                    {guest.alreadyCheckedIn
                      ? "Already checked in"
                      : "Not checked in"}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void createInvitation(guest)}
                  aria-label={`Create QR for ${guest.name}`}
                >
                  Create QR
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void manuallyCheckIn(guest)}
                  aria-label={`Check in ${guest.name} manually`}
                >
                  Manual check-in
                </button>
              </article>
            ))}
          </div>
        </form>
      </div>

      {qrInvitation ? (
        <div className="checkin-qr">
          <div
            className="checkin-qr-image"
            role="img"
            aria-label={`QR invitation for ${qrInvitation.guestName}`}
          >
            <QRCodeSVG
              value={qrInvitation.token}
              size={220}
              aria-hidden="true"
            />
          </div>
          <p>Invitation QR for {qrInvitation.guestName}</p>
        </div>
      ) : null}

      <div className="checkin-token">
        <label htmlFor="invitation-qr-token">Invitation QR token</label>
        <input
          id="invitation-qr-token"
          value={qrToken}
          onChange={(event) => setQrToken(event.target.value)}
          autoComplete="off"
        />
        <button
          type="button"
          disabled={isBusy || !qrToken.trim()}
          onClick={() => void validateInvitation()}
        >
          Validate invitation
        </button>
      </div>

      {verifiedInvitation && !verifiedInvitation.alreadyCheckedIn ? (
        <button
          type="button"
          className="checkin-confirm"
          disabled={isBusy}
          onClick={() => void confirmCheckIn()}
        >
          Confirm check-in
        </button>
      ) : null}
      {verifiedInvitation?.alreadyCheckedIn ? (
        <p className="checkin-error" role="alert">
          {verifiedInvitation.guestName} has already checked in.
        </p>
      ) : null}
      {overrideAvailable && verifiedInvitation?.alreadyCheckedIn ? (
        <div className="checkin-override">
          <label htmlFor="checkin-override-reason">Override reason</label>
          <input
            id="checkin-override-reason"
            value={overrideReason}
            onChange={(event) => setOverrideReason(event.target.value)}
            maxLength={191}
          />
          <button
            type="button"
            disabled={isBusy || !overrideReason.trim()}
            onClick={() => void confirmCheckIn(true)}
          >
            Confirm authorized override
          </button>
        </div>
      ) : null}
      {checkInError ? (
        <p className="checkin-error" role="alert">
          {checkInError}
        </p>
      ) : null}
      {checkInStatus ? (
        <p
          className="checkin-status"
          role="status"
          aria-label="Check-in status"
        >
          {checkInStatus}
        </p>
      ) : null}
    </section>
  );
}
