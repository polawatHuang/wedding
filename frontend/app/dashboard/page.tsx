"use client";

import { useCallback, useEffect, useState } from "react";
import CheckInPanel from "./CheckInPanel";
import WeddingRenderer, {
  type WeddingConfiguration,
} from "../components/WeddingRenderer";

export default function DashboardPage() {
  const [brideName, setBrideName] = useState("Aom");
  const [groomName, setGroomName] = useState("Polawat");
  const [weddingDate, setWeddingDate] = useState("2027-02-14");
  const [status, setStatus] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [envelopeTemplate, setEnvelopeTemplate] = useState("champagne-luxury");
  const [envelopeColor, setEnvelopeColor] = useState("#C7A86A");
  const [initials, setInitials] = useState("AP");
  const [guests, setGuests] = useState<
    Array<{
      id: string;
      name: string;
      phone?: string;
      attendanceStatus: string;
    }>
  >([]);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestStatus, setGuestStatus] = useState("PENDING");
  const [guestSearch, setGuestSearch] = useState("");

  const configuration: WeddingConfiguration = {
    couple: { brideName, groomName },
    weddingDate,
    theme: { primaryColor: "#C7A86A", typography: "serif" },
  };

  const authorizedRequest = useCallback(
    async (path: string, method = "GET", body?: object) => {
      const sessionCookie = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("wedding_session="))
        ?.slice("wedding_session=".length);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}${path}`,
        {
          method,
          headers: {
            "Content-Type": "application/json",
            ...(sessionCookie
              ? { Authorization: `Bearer ${decodeURIComponent(sessionCookie)}` }
              : {}),
          },
          body: body ? JSON.stringify(body) : undefined,
          credentials: "include",
        },
      );
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      return response.json();
    },
    [],
  );

  async function loadGuests(search = guestSearch) {
    try {
      const query = search ? `?search=${encodeURIComponent(search)}` : "";
      const response = await authorizedRequest(
        `/api/v1/projects/project-1/guests${query}`,
      );
      setGuests(response.guests);
    } catch {
      setGuests([]);
      setStatus("Guest roster could not be loaded.");
    }
  }

  async function downloadGuestExport(format: "csv" | "xlsx") {
    const sessionCookie = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("wedding_session="))
      ?.slice("wedding_session=".length);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/projects/project-1/guests/export?format=${format}${guestSearch ? `&search=${encodeURIComponent(guestSearch)}` : ""}`,
        {
          headers: sessionCookie
            ? { Authorization: `Bearer ${decodeURIComponent(sessionCookie)}` }
            : {},
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = format === "xlsx" ? "guests.xls" : "guests.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setStatus("Guest export could not be downloaded.");
    }
  }

  useEffect(() => {
    void loadGuests();
  }, []);

  async function save() {
    setStatus("Saving...");
    try {
      await authorizedRequest(
        "/api/v1/projects/project-1/configuration",
        "PUT",
        configuration,
      );
      setStatus("Saved");
      return true;
    } catch {
      setStatus("Save failed. Check your session and try again.");
      return false;
    }
  }

  async function createPreview() {
    setStatus("Creating preview...");
    try {
      const saved = await save();
      if (!saved) return;
      const response = await authorizedRequest(
        "/api/v1/projects/project-1/preview",
        "POST",
      );
      setPreviewUrl(`/preview/${response.token}`);
      setStatus("Preview ready");
    } catch {
      setStatus("Preview creation failed. Check your session and try again.");
    }
  }

  async function publish() {
    setStatus("Publishing...");
    try {
      const saved = await authorizedRequest(
        "/api/v1/projects/project-1/configuration",
        "PUT",
        configuration,
      );
      if (!saved) return;
      await authorizedRequest("/api/v1/projects/project-1/publish", "POST", {
        confirmed: true,
      });
      setStatus("Published");
    } catch {
      setStatus("Publish failed. Check your session and try again.");
    }
  }

  async function saveEnvelope() {
    setStatus("Saving envelope...");
    try {
      await authorizedRequest("/api/v1/projects/project-1/envelope", "PUT", {
        templateId: envelopeTemplate,
        envelopeColor,
        initials,
        openingAnimation: "flap-reveal",
        transitionSpeed: "medium",
        reducedMotion: false,
        soundEnabled: false,
      });
      setStatus("Envelope saved");
    } catch {
      setStatus("Envelope save failed. Check your session and try again.");
    }
  }

  async function addGuest() {
    if (!guestName.trim()) return;
    try {
      await authorizedRequest("/api/v1/projects/project-1/guests", "POST", {
        name: guestName,
        phone: guestPhone || undefined,
        attendanceStatus: guestStatus,
      });
      setGuestName("");
      setGuestPhone("");
      setGuestStatus("PENDING");
      await loadGuests();
    } catch {
      setStatus("Guest could not be added.");
    }
  }

  async function updateGuestStatus(guestId: string, attendanceStatus: string) {
    try {
      await authorizedRequest(
        `/api/v1/projects/project-1/guests/${guestId}`,
        "PATCH",
        { attendanceStatus },
      );
      await loadGuests();
    } catch {
      setStatus("Guest status could not be updated.");
    }
  }

  async function deleteGuest(guestId: string) {
    try {
      await authorizedRequest(
        `/api/v1/projects/project-1/guests/${guestId}`,
        "DELETE",
      );
      await loadGuests();
    } catch {
      setStatus("Guest could not be deleted.");
    }
  }

  return (
    <main className="shell">
      <p className="eyebrow">Tenant Dashboard</p>
      <h1>Wedding workspace</h1>
      <div className="editor-grid">
        <label>
          Bride
          <input
            value={brideName}
            onChange={(event) => setBrideName(event.target.value)}
          />
        </label>
        <label>
          Groom
          <input
            value={groomName}
            onChange={(event) => setGroomName(event.target.value)}
          />
        </label>
        <label>
          Wedding date
          <input
            type="date"
            value={weddingDate}
            onChange={(event) => setWeddingDate(event.target.value)}
          />
        </label>
        <label>
          Envelope design
          <select
            value={envelopeTemplate}
            onChange={(event) => setEnvelopeTemplate(event.target.value)}
          >
            <option value="champagne-luxury">Luxury Champagne</option>
            <option value="classic-ivory">Classic Ivory</option>
            <option value="romantic-pink">Romantic Pink</option>
            <option value="floral-garden">Floral Garden</option>
            <option value="modern-minimal">Modern Minimal</option>
            <option value="royal-gold">Royal Gold</option>
            <option value="chinese-red">Chinese Red</option>
            <option value="premium-black">Premium Black</option>
          </select>
        </label>
        <label>
          Envelope color
          <input
            type="color"
            value={envelopeColor}
            onChange={(event) => setEnvelopeColor(event.target.value)}
          />
        </label>
        <label>
          Initials
          <input
            value={initials}
            onChange={(event) => setInitials(event.target.value)}
          />
        </label>
        <WeddingRenderer configuration={configuration} />
        <CheckInPanel request={authorizedRequest} />
        <div className="actions">
          <button type="button" onClick={save}>
            Save preview
          </button>
          <button type="button" onClick={createPreview}>
            Open preview
          </button>
          <button type="button" onClick={publish}>
            Publish
          </button>
          <button type="button" onClick={saveEnvelope}>
            Save envelope
          </button>
          {previewUrl ? <a href={previewUrl}>Preview link</a> : null}
          <span role="status">{status}</span>
        </div>
        <section
          className="guest-manager"
          aria-labelledby="guest-manager-title"
        >
          <h2 id="guest-manager-title">Guest management</h2>
          <div className="guest-actions">
            <input
              aria-label="Search guests"
              placeholder="Search guests"
              value={guestSearch}
              onChange={(event) => setGuestSearch(event.target.value)}
            />
            <button type="button" onClick={() => void loadGuests()}>
              Search
            </button>
            <button
              type="button"
              onClick={() => void downloadGuestExport("csv")}
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void downloadGuestExport("xlsx")}
            >
              Export Excel
            </button>
          </div>
          <div className="guest-add">
            <input
              aria-label="Guest name"
              placeholder="Guest name"
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
            />
            <input
              aria-label="Guest phone"
              placeholder="Phone"
              value={guestPhone}
              onChange={(event) => setGuestPhone(event.target.value)}
            />
            <select
              aria-label="Guest attendance"
              value={guestStatus}
              onChange={(event) => setGuestStatus(event.target.value)}
            >
              <option value="PENDING">Pending</option>
              <option value="ATTENDING">Attending</option>
              <option value="NOT_ATTENDING">Not Attending</option>
              <option value="MAYBE">Maybe</option>
            </select>
            <button type="button" onClick={() => void addGuest()}>
              Add guest
            </button>
          </div>
          <div className="guest-list">
            {guests.map((guest) => (
              <article className="guest-row" key={guest.id}>
                <div>
                  <strong>{guest.name}</strong>
                  {guest.phone ? <span>{guest.phone}</span> : null}
                </div>
                <select
                  aria-label={`Attendance for ${guest.name}`}
                  value={guest.attendanceStatus}
                  onChange={(event) =>
                    void updateGuestStatus(guest.id, event.target.value)
                  }
                >
                  <option value="PENDING">Pending</option>
                  <option value="ATTENDING">Attending</option>
                  <option value="NOT_ATTENDING">Not Attending</option>
                  <option value="MAYBE">Maybe</option>
                </select>
                <button
                  type="button"
                  onClick={() => void deleteGuest(guest.id)}
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
