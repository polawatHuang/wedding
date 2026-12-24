"use client";

import { useEffect, useState } from "react";
import type { WeddingConfiguration } from "../../components/WeddingRenderer";
import EnvelopeOpening, {
  type EnvelopeConfiguration,
} from "../../components/EnvelopeOpening";

export default function PreviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const [configuration, setConfiguration] = useState<WeddingConfiguration | null>(null);
  const [envelope, setEnvelope] = useState<EnvelopeConfiguration | null>(null);
  const [previewToken, setPreviewToken] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(({ token }) => {
      setPreviewToken(token);
      fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/preview/${token}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Preview unavailable");
        return response.json();
      })
      .then((data) => {
        setConfiguration(data.configuration);
        setEnvelope(data.envelope);
      })
      .catch(() => setError("This preview has expired or is unavailable"));
    });
  }, [params]);

  return (
    <main className="shell">
      <p className="eyebrow">Guest preview</p>
      {configuration ? (
        <EnvelopeOpening
          configuration={configuration}
          envelope={envelope}
          rsvpEndpoint={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/preview/${previewToken}/rsvp`}
          rsvpMode="preview"
        />
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}
