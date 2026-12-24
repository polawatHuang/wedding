"use client";

import { useState } from "react";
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

  const configuration: WeddingConfiguration = {
    couple: { brideName, groomName },
    weddingDate,
    theme: { primaryColor: "#C7A86A", typography: "serif" },
  };

  async function authorizedRequest(path: string, method = "GET", body?: object) {
    const sessionCookie = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("wedding_session="))
      ?.slice("wedding_session=".length);
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(sessionCookie ? { Authorization: `Bearer ${decodeURIComponent(sessionCookie)}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  }

  async function save() {
    setStatus("Saving...");
    try {
      await authorizedRequest("/api/v1/projects/project-1/configuration", "PUT", configuration);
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
      await authorizedRequest(
        "/api/v1/projects/project-1/publish",
        "POST",
        { confirmed: true },
      );
      setStatus("Published");
    } catch {
      setStatus("Publish failed. Check your session and try again.");
    }
  }

  async function saveEnvelope() {
    setStatus("Saving envelope...");
    try {
      await authorizedRequest(
        "/api/v1/projects/project-1/envelope",
        "PUT",
        {
          templateId: envelopeTemplate,
          envelopeColor,
          initials,
          openingAnimation: "flap-reveal",
          transitionSpeed: "medium",
          reducedMotion: false,
          soundEnabled: false,
        },
      );
      setStatus("Envelope saved");
    } catch {
      setStatus("Envelope save failed. Check your session and try again.");
    }
  }

  return (
    <main className="shell">
      <p className="eyebrow">Tenant Dashboard</p>
      <h1>Wedding workspace</h1>
      <div className="editor-grid">
        <label>
          Bride
          <input value={brideName} onChange={(event) => setBrideName(event.target.value)} />
        </label>
        <label>
          Groom
          <input value={groomName} onChange={(event) => setGroomName(event.target.value)} />
        </label>
        <label>
          Wedding date
          <input type="date" value={weddingDate} onChange={(event) => setWeddingDate(event.target.value)} />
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
          <input type="color" value={envelopeColor} onChange={(event) => setEnvelopeColor(event.target.value)} />
        </label>
        <label>
          Initials
          <input value={initials} onChange={(event) => setInitials(event.target.value)} />
        </label>
        <WeddingRenderer configuration={configuration} />
        <div className="actions">
          <button type="button" onClick={save}>Save preview</button>
          <button type="button" onClick={createPreview}>Open preview</button>
          <button type="button" onClick={publish}>Publish</button>
          <button type="button" onClick={saveEnvelope}>Save envelope</button>
          {previewUrl ? <a href={previewUrl}>Preview link</a> : null}
          <span role="status">{status}</span>
        </div>
      </div>
    </main>
  );
}
