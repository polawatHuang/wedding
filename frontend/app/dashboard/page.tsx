"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import CheckInPanel from "./CheckInPanel";
import WeddingPreviewSimulator from "../components/WeddingPreviewSimulator";
import type { EnvelopeConfiguration } from "../components/EnvelopeOpening";
import type {
  CustomRSVPQuestion,
  WeddingConfiguration,
  WeddingRSVPConfiguration,
} from "../components/WeddingRenderer";

type PreviewVersion = {
  id: string;
  createdAt: string;
  expiresAt: string;
};

type RSVPAnalytics = {
  totalInvited: number;
  totalResponses: number;
  attending: number;
  declined: number;
  pending: number;
  accompanyingGuests: number;
  expectedAttendance: number;
  responseRate: number;
  checkedIn: number;
  notCheckedIn: number;
  categoryBreakdown: Array<{ category: string; count: number }>;
  dailyResponses: Array<{ date: string; count: number }>;
  responseRecords: Array<{
    submittedAt: string;
    attendanceStatus: string;
    attendeeCount: number;
    guestCategory: string | null;
    invitationSource: string;
    checkedIn: boolean;
  }>;
};

type EditorSnapshot = {
  configuration: WeddingConfiguration;
  envelope: EnvelopeConfiguration;
};

type RSVPFieldKey = keyof WeddingRSVPConfiguration["fields"];

const defaultEnvelope: EnvelopeConfiguration = {
  templateId: "champagne-luxury",
  envelopeColor: "#C7A86A",
  initials: "AP",
  openingAnimation: "flap-reveal",
  transitionSpeed: "medium",
  reducedMotion: false,
  soundEnabled: false,
};

const defaultRSVPConfiguration: WeddingRSVPConfiguration = {
  title: "RSVP",
  welcomeMessage: "Please let us know if you can celebrate with us.",
  fields: {
    phone: false,
    email: false,
    attendeeCount: true,
    guestCategory: false,
    mealPreference: false,
    dietaryRestrictions: false,
    notes: false,
  },
  customQuestions: [],
};

function normalizeRSVPConfiguration(
  value?: WeddingRSVPConfiguration,
): WeddingRSVPConfiguration {
  const fields = value?.fields;
  const customQuestions = Array.isArray(value?.customQuestions)
    ? value.customQuestions.filter(
        (question): question is CustomRSVPQuestion =>
          typeof question?.id === "string" &&
          typeof question.label === "string" &&
          typeof question.required === "boolean",
      )
    : [];
  return {
    title: typeof value?.title === "string" ? value.title : "RSVP",
    welcomeMessage:
      typeof value?.welcomeMessage === "string"
        ? value.welcomeMessage
        : defaultRSVPConfiguration.welcomeMessage,
    fields: {
      phone:
        typeof fields?.phone === "boolean"
          ? fields.phone
          : defaultRSVPConfiguration.fields.phone,
      email:
        typeof fields?.email === "boolean"
          ? fields.email
          : defaultRSVPConfiguration.fields.email,
      attendeeCount:
        typeof fields?.attendeeCount === "boolean"
          ? fields.attendeeCount
          : defaultRSVPConfiguration.fields.attendeeCount,
      guestCategory:
        typeof fields?.guestCategory === "boolean"
          ? fields.guestCategory
          : defaultRSVPConfiguration.fields.guestCategory,
      mealPreference:
        typeof fields?.mealPreference === "boolean"
          ? fields.mealPreference
          : defaultRSVPConfiguration.fields.mealPreference,
      dietaryRestrictions:
        typeof fields?.dietaryRestrictions === "boolean"
          ? fields.dietaryRestrictions
          : defaultRSVPConfiguration.fields.dietaryRestrictions,
      notes:
        typeof fields?.notes === "boolean"
          ? fields.notes
          : defaultRSVPConfiguration.fields.notes,
    },
    customQuestions,
  };
}

function parseGuestCSV(csv: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];
    if (character === '"') {
      if (quoted && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(field.trim());
      field = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && csv[index + 1] === "\n") index += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2 || rows.length > 501) {
    throw new Error("CSV must contain a header and between 1 and 500 guests.");
  }

  const headers = rows[0].map((header) =>
    header.toLowerCase().replace(/[\s_-]/g, ""),
  );
  const nameIndex = headers.indexOf("name");
  if (nameIndex < 0) throw new Error("CSV must include a name column.");
  return rows.slice(1).map((values) => {
    const guest: Record<string, string> = {
      name: values[nameIndex] ?? "",
    };
    for (const header of ["phone", "email", "category", "attendancestatus"]) {
      const columnIndex = headers.indexOf(header);
      const value = columnIndex >= 0 ? values[columnIndex] : "";
      if (value) {
        guest[header === "attendancestatus" ? "attendanceStatus" : header] =
          value;
      }
    }
    return guest;
  });
}

export default function DashboardPage() {
  const [brideName, setBrideName] = useState("Aom");
  const [groomName, setGroomName] = useState("Polawat");
  const [weddingDate, setWeddingDate] = useState("2027-02-14");
  const [themeColor, setThemeColor] = useState("#C7A86A");
  const [typography, setTypography] = useState("serif");
  const [rsvpSettings, setRSVPSettings] = useState(defaultRSVPConfiguration);
  const [customQuestionDraft, setCustomQuestionDraft] = useState("");
  const [customQuestionRequired, setCustomQuestionRequired] = useState(false);
  const [status, setStatus] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewVersions, setPreviewVersions] = useState<PreviewVersion[]>([]);
  const [selectedPreviewId, setSelectedPreviewId] = useState("");
  const [rsvpAnalytics, setRSVPAnalytics] = useState<RSVPAnalytics | null>(
    null,
  );
  const [analyticsError, setAnalyticsError] = useState("");
  const [isEditorLoaded, setIsEditorLoaded] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState("");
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
  const [guestImportStatus, setGuestImportStatus] = useState("");

  const configuration = useMemo<WeddingConfiguration>(
    () => ({
      couple: { brideName, groomName },
      weddingDate,
      theme: { primaryColor: themeColor, typography },
      rsvp: rsvpSettings,
    }),
    [brideName, groomName, weddingDate, themeColor, typography, rsvpSettings],
  );
  const envelope = useMemo<EnvelopeConfiguration>(
    () => ({
      templateId: envelopeTemplate,
      envelopeColor,
      initials,
      openingAnimation: "flap-reveal",
      transitionSpeed: "medium",
      reducedMotion: false,
      soundEnabled: false,
    }),
    [envelopeTemplate, envelopeColor, initials],
  );
  const editorSnapshot = useMemo<EditorSnapshot>(
    () => ({ configuration, envelope }),
    [configuration, envelope],
  );
  const editorSnapshotKey = JSON.stringify(editorSnapshot);
  const previewToken = previewUrl.split("/").pop();

  const authorizedRequest = useCallback(
    async <T = any,>(
      path: string,
      method = "GET",
      body?: object,
    ): Promise<T> => {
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
      return (await response.json()) as T;
    },
    [],
  );

  const persistEditorSnapshot = useCallback(
    async (snapshot: EditorSnapshot) => {
      setStatus("Saving...");
      try {
        await authorizedRequest(
          "/api/v1/projects/project-1/configuration",
          "PUT",
          snapshot.configuration,
        );
        await authorizedRequest(
          "/api/v1/projects/project-1/envelope",
          "PUT",
          snapshot.envelope,
        );
        setSavedSnapshot(JSON.stringify(snapshot));
        setStatus("Saved");
        return true;
      } catch {
        setStatus(
          "Wedding draft could not be saved. Check your session and try again.",
        );
        return false;
      }
    },
    [authorizedRequest],
  );

  const loadPreviewHistory = useCallback(async () => {
    const response = await authorizedRequest<{
      versions: PreviewVersion[];
    }>("/api/v1/projects/project-1/previews");
    setPreviewVersions(response.versions);
  }, [authorizedRequest]);

  const loadRSVPAnalytics = useCallback(async () => {
    try {
      const analytics = await authorizedRequest<RSVPAnalytics>(
        "/api/v1/projects/project-1/rsvp-analytics",
      );
      setRSVPAnalytics(analytics);
      setAnalyticsError("");
    } catch {
      setAnalyticsError("RSVP analytics could not be loaded.");
    }
  }, [authorizedRequest]);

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

  useEffect(() => {
    void loadRSVPAnalytics();
    const interval = window.setInterval(() => {
      void loadRSVPAnalytics();
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [loadRSVPAnalytics]);

  useEffect(() => {
    let active = true;
    async function loadEditor() {
      try {
        const draft = await authorizedRequest<{
          configuration: WeddingConfiguration | null;
        }>("/api/v1/projects/project-1/configuration");
        let savedEnvelope: EnvelopeConfiguration | null = null;
        try {
          const response = await authorizedRequest<{
            configuration: EnvelopeConfiguration;
          }>("/api/v1/projects/project-1/envelope");
          savedEnvelope = response.configuration;
        } catch (error) {
          if (
            !(error instanceof Error) ||
            error.message !== "Request failed with status 404"
          ) {
            throw error;
          }
        }
        const history = await authorizedRequest<{
          versions: PreviewVersion[];
        }>("/api/v1/projects/project-1/previews");
        if (!active) return;

        const loadedConfiguration: WeddingConfiguration = {
          couple: {
            brideName: draft.configuration?.couple?.brideName ?? "Aom",
            groomName: draft.configuration?.couple?.groomName ?? "Polawat",
          },
          weddingDate: draft.configuration?.weddingDate ?? "2027-02-14",
          theme: {
            primaryColor: draft.configuration?.theme?.primaryColor ?? "#C7A86A",
            typography: draft.configuration?.theme?.typography ?? "serif",
            backgroundColor: draft.configuration?.theme?.backgroundColor,
          },
          rsvp: normalizeRSVPConfiguration(draft.configuration?.rsvp),
        };
        const loadedEnvelope: EnvelopeConfiguration = {
          ...defaultEnvelope,
          ...savedEnvelope,
        };
        setBrideName(loadedConfiguration.couple?.brideName ?? "Aom");
        setGroomName(loadedConfiguration.couple?.groomName ?? "Polawat");
        setWeddingDate(loadedConfiguration.weddingDate ?? "2027-02-14");
        setThemeColor(loadedConfiguration.theme?.primaryColor ?? "#C7A86A");
        setTypography(loadedConfiguration.theme?.typography ?? "serif");
        setRSVPSettings(loadedConfiguration.rsvp ?? defaultRSVPConfiguration);
        setEnvelopeTemplate(loadedEnvelope.templateId ?? "champagne-luxury");
        setEnvelopeColor(loadedEnvelope.envelopeColor ?? "#C7A86A");
        setInitials(loadedEnvelope.initials ?? "AP");
        setPreviewVersions(history.versions);
        setSavedSnapshot(
          JSON.stringify({
            configuration: loadedConfiguration,
            envelope: loadedEnvelope,
          }),
        );
        setIsEditorLoaded(true);
        setStatus("");
      } catch {
        if (active) {
          setStatus("The saved wedding configuration could not be loaded.");
        }
      }
    }
    void loadEditor();
    return () => {
      active = false;
    };
  }, [authorizedRequest]);

  useEffect(() => {
    if (!isEditorLoaded || editorSnapshotKey === savedSnapshot) return;
    setStatus("Unsaved changes");
    const timeout = window.setTimeout(() => {
      void persistEditorSnapshot(editorSnapshot);
    }, 750);
    return () => window.clearTimeout(timeout);
  }, [
    editorSnapshot,
    editorSnapshotKey,
    isEditorLoaded,
    persistEditorSnapshot,
    savedSnapshot,
  ]);

  async function save() {
    return persistEditorSnapshot(editorSnapshot);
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
      await loadPreviewHistory();
      setStatus("Preview ready");
    } catch {
      setStatus("Preview creation failed. Check your session and try again.");
    }
  }

  async function publish() {
    if (!window.confirm("Publish this wedding website now?")) return;
    setStatus("Publishing...");
    try {
      const saved = await persistEditorSnapshot(editorSnapshot);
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
    await persistEditorSnapshot(editorSnapshot);
  }

  async function restorePreviewVersion(previewId: string) {
    setStatus("Restoring version...");
    try {
      const restored = await authorizedRequest<{
        configuration: WeddingConfiguration;
        envelope: EnvelopeConfiguration | null;
      }>(
        `/api/v1/projects/project-1/previews/${encodeURIComponent(previewId)}/restore`,
        "POST",
      );
      const restoredConfiguration: WeddingConfiguration = {
        couple: {
          brideName: restored.configuration.couple?.brideName ?? "Aom",
          groomName: restored.configuration.couple?.groomName ?? "Polawat",
        },
        weddingDate: restored.configuration.weddingDate ?? "2027-02-14",
        theme: {
          primaryColor: restored.configuration.theme?.primaryColor ?? "#C7A86A",
          typography: restored.configuration.theme?.typography ?? "serif",
          backgroundColor: restored.configuration.theme?.backgroundColor,
        },
        rsvp: normalizeRSVPConfiguration(restored.configuration.rsvp),
      };
      const restoredEnvelope: EnvelopeConfiguration = {
        ...defaultEnvelope,
        ...restored.envelope,
      };
      setBrideName(restoredConfiguration.couple?.brideName ?? "Aom");
      setGroomName(restoredConfiguration.couple?.groomName ?? "Polawat");
      setWeddingDate(restoredConfiguration.weddingDate ?? "2027-02-14");
      setThemeColor(restoredConfiguration.theme?.primaryColor ?? "#C7A86A");
      setTypography(restoredConfiguration.theme?.typography ?? "serif");
      setRSVPSettings(restoredConfiguration.rsvp ?? defaultRSVPConfiguration);
      setEnvelopeTemplate(restoredEnvelope.templateId ?? "champagne-luxury");
      setEnvelopeColor(restoredEnvelope.envelopeColor ?? "#C7A86A");
      setInitials(restoredEnvelope.initials ?? "AP");
      setSavedSnapshot(
        JSON.stringify({
          configuration: restoredConfiguration,
          envelope: restoredEnvelope,
        }),
      );
      await loadPreviewHistory();
      setStatus("Version restored");
    } catch {
      setStatus("Preview version could not be restored.");
    }
  }

  function updateRSVPField(field: RSVPFieldKey, enabled: boolean) {
    setRSVPSettings((settings) => ({
      ...settings,
      fields: { ...settings.fields, [field]: enabled },
    }));
  }

  function addCustomQuestion() {
    const label = customQuestionDraft.trim();
    if (!label) return;
    setRSVPSettings((settings) => ({
      ...settings,
      customQuestions: [
        ...settings.customQuestions,
        {
          id: crypto.randomUUID(),
          label,
          required: customQuestionRequired,
        },
      ],
    }));
    setCustomQuestionDraft("");
    setCustomQuestionRequired(false);
  }

  function removeCustomQuestion(questionId: string) {
    setRSVPSettings((settings) => ({
      ...settings,
      customQuestions: settings.customQuestions.filter(
        (question) => question.id !== questionId,
      ),
    }));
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

  async function importGuestCSV(file?: File) {
    if (!file) return;
    setGuestImportStatus("Importing guests...");
    try {
      if (file.size > 1_000_000) {
        throw new Error("CSV file must be smaller than 1 MB.");
      }
      const guestsToImport = parseGuestCSV(await file.text());
      const result = await authorizedRequest<{
        imported: number;
        conflicts: Array<{ reason: string }>;
      }>("/api/v1/projects/project-1/guests/import", "POST", {
        guests: guestsToImport,
      });
      setGuestImportStatus(
        `Imported ${result.imported} guests. ${result.conflicts.length} rows need review.`,
      );
      await loadGuests();
    } catch (error) {
      setGuestImportStatus(
        error instanceof Error
          ? error.message
          : "Guest list could not be imported.",
      );
    }
  }

  return (
    <main className="shell dashboard-shell">
      <p className="eyebrow">Tenant Dashboard</p>
      <h1>Wedding workspace</h1>
      <div className="editor-grid dashboard-grid">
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
          Invitation theme color
          <input
            type="color"
            value={themeColor}
            onChange={(event) => setThemeColor(event.target.value)}
          />
        </label>
        <label>
          Invitation typography
          <select
            value={typography}
            onChange={(event) => setTypography(event.target.value)}
          >
            <option value="serif">Serif</option>
            <option value="sans-serif">Sans serif</option>
          </select>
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
        <section className="rsvp-editor" aria-labelledby="rsvp-editor-title">
          <h2 id="rsvp-editor-title">RSVP form customization</h2>
          <label>
            RSVP form title
            <input
              value={rsvpSettings.title}
              onChange={(event) =>
                setRSVPSettings((settings) => ({
                  ...settings,
                  title: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Welcome message
            <textarea
              value={rsvpSettings.welcomeMessage}
              onChange={(event) =>
                setRSVPSettings((settings) => ({
                  ...settings,
                  welcomeMessage: event.target.value,
                }))
              }
              rows={3}
            />
          </label>
          <fieldset>
            <legend>Optional RSVP fields</legend>
            <div className="rsvp-field-toggles">
              {(
                [
                  ["phone", "Phone number"],
                  ["email", "Email"],
                  ["attendeeCount", "Number of attendees"],
                  ["guestCategory", "Guest category"],
                  ["mealPreference", "Meal preference"],
                  ["dietaryRestrictions", "Dietary restrictions"],
                  ["notes", "Additional notes"],
                ] as const
              ).map(([field, label]) => (
                <label key={field}>
                  <input
                    checked={rsvpSettings.fields[field]}
                    onChange={(event) =>
                      updateRSVPField(field, event.target.checked)
                    }
                    type="checkbox"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="custom-question-editor">
            <label>
              Add a custom question
              <input
                value={customQuestionDraft}
                onChange={(event) => setCustomQuestionDraft(event.target.value)}
              />
            </label>
            <label className="rsvp-checkbox">
              <input
                checked={customQuestionRequired}
                onChange={(event) =>
                  setCustomQuestionRequired(event.target.checked)
                }
                type="checkbox"
              />
              Required
            </label>
            <button
              disabled={!customQuestionDraft.trim()}
              onClick={addCustomQuestion}
              type="button"
            >
              Add question
            </button>
          </div>
          {rsvpSettings.customQuestions.map((question) => (
            <div className="custom-question-row" key={question.id}>
              <span>
                {question.label}
                {question.required ? " (required)" : ""}
              </span>
              <button
                onClick={() => removeCustomQuestion(question.id)}
                type="button"
              >
                Remove
              </button>
            </div>
          ))}
        </section>
        <WeddingPreviewSimulator
          configuration={configuration}
          envelope={envelope}
          rsvpEndpoint={
            previewToken
              ? `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/preview/${previewToken}/rsvp`
              : undefined
          }
          versions={previewVersions}
          selectedVersionId={selectedPreviewId}
          onSelectVersion={setSelectedPreviewId}
          onRestoreVersion={restorePreviewVersion}
        />
        <CheckInPanel request={authorizedRequest} />
        <section
          className="rsvp-analytics"
          aria-labelledby="rsvp-analytics-title"
        >
          <div className="rsvp-analytics-heading">
            <div>
              <p className="eyebrow">Guest responses</p>
              <h2 id="rsvp-analytics-title">RSVP analytics</h2>
            </div>
            <button onClick={() => void loadRSVPAnalytics()} type="button">
              Refresh analytics
            </button>
          </div>
          {analyticsError ? <p role="alert">{analyticsError}</p> : null}
          {rsvpAnalytics ? (
            <>
              <div className="rsvp-summary-cards">
                <article>
                  <span>Total invited</span>
                  <strong>{rsvpAnalytics.totalInvited}</strong>
                </article>
                <article>
                  <span>Confirmed</span>
                  <strong>{rsvpAnalytics.attending}</strong>
                </article>
                <article>
                  <span>Declined</span>
                  <strong>{rsvpAnalytics.declined}</strong>
                </article>
                <article>
                  <span>Pending</span>
                  <strong>{rsvpAnalytics.pending}</strong>
                </article>
                <article>
                  <span>Accompanying guests</span>
                  <strong>{rsvpAnalytics.accompanyingGuests}</strong>
                </article>
                <article>
                  <span>Expected attendance</span>
                  <strong>{rsvpAnalytics.expectedAttendance}</strong>
                </article>
                <article>
                  <span>Response rate</span>
                  <strong>{rsvpAnalytics.responseRate}%</strong>
                </article>
              </div>
              <div
                className="rsvp-response-chart"
                aria-label="RSVP response breakdown"
              >
                {[
                  ["Confirmed", rsvpAnalytics.attending, "#55765a"],
                  ["Declined", rsvpAnalytics.declined, "#a44d43"],
                  ["Pending", rsvpAnalytics.pending, "#9a7435"],
                ].map(([label, count, color]) => (
                  <div className="rsvp-response-row" key={label}>
                    <span>{label}</span>
                    <div
                      aria-label={`${label}: ${count}`}
                      className="rsvp-response-track"
                      role="img"
                    >
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            rsvpAnalytics.totalResponses
                              ? (Number(count) / rsvpAnalytics.totalResponses) *
                                  100
                              : 0,
                          )}%`,
                          backgroundColor: String(color),
                        }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
              <div className="rsvp-report-summary">
                <h3>Guest categories</h3>
                {rsvpAnalytics.categoryBreakdown.length ? (
                  <ul>
                    {rsvpAnalytics.categoryBreakdown.map((category) => (
                      <li key={category.category}>
                        <span>{category.category}</span>
                        <strong>{category.count}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No responses have been submitted.</p>
                )}
                <p>
                  Check-in status: {rsvpAnalytics.checkedIn} checked in,{" "}
                  {rsvpAnalytics.notCheckedIn} not checked in
                </p>
              </div>
              <div className="rsvp-report-table-wrapper">
                <h3>Recent attendance report</h3>
                <div className="rsvp-response-records">
                  {rsvpAnalytics.responseRecords.map((record, index) => (
                    <article key={`${record.submittedAt}-${index}`}>
                      <time dateTime={record.submittedAt}>
                        {new Date(record.submittedAt).toLocaleString()}
                      </time>
                      <dl>
                        <div>
                          <dt>Attendance</dt>
                          <dd>{record.attendanceStatus}</dd>
                        </div>
                        <div>
                          <dt>Guest count</dt>
                          <dd>{record.attendeeCount}</dd>
                        </div>
                        <div>
                          <dt>Category</dt>
                          <dd>{record.guestCategory ?? "Uncategorized"}</dd>
                        </div>
                        <div>
                          <dt>Source</dt>
                          <dd>{record.invitationSource}</dd>
                        </div>
                        <div>
                          <dt>Check-in</dt>
                          <dd>
                            {record.checkedIn ? "Checked in" : "Not checked in"}
                          </dd>
                        </div>
                      </dl>
                    </article>
                  ))}
                </div>
              </div>
            </>
          ) : analyticsError ? null : (
            <p>Loading RSVP analytics...</p>
          )}
        </section>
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
            <label className="guest-import">
              Import guests from CSV
              <input
                accept=".csv,text/csv"
                aria-label="Import guests from CSV"
                type="file"
                onChange={(event) => {
                  void importGuestCSV(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>
          {guestImportStatus ? (
            <p className="guest-import-status" role="status">
              {guestImportStatus}
            </p>
          ) : null}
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
