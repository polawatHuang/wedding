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
        <WeddingRenderer configuration={configuration} />
        <div className="actions">
          <button type="button" onClick={save}>Save preview</button>
          <button type="button" onClick={createPreview}>Open preview</button>
          <button type="button" onClick={publish}>Publish</button>
          {previewUrl ? <a href={previewUrl}>Preview link</a> : null}
          <span role="status">{status}</span>
        </div>
      </div>
    </main>
  );
}
