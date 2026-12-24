"use client";

import { useEffect, useState } from "react";
import type { WeddingConfiguration } from "../../components/WeddingRenderer";
import EnvelopeOpening, {
  type EnvelopeConfiguration,
} from "../../components/EnvelopeOpening";

export default function PublishedWeddingPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [configuration, setConfiguration] = useState<WeddingConfiguration | null>(null);
  const [envelope, setEnvelope] = useState<EnvelopeConfiguration | null>(null);
  const [projectId, setProjectId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(({ projectId: resolvedProjectId }) => {
      setProjectId(resolvedProjectId);
      fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/public/projects/${resolvedProjectId}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Wedding not published");
        return response.json();
      })
      .then((data) => {
        setConfiguration(data.configuration);
        setEnvelope(data.envelope);
      })
      .catch(() => setError("This wedding is not published or is unavailable"));
    });
  }, [params]);

  return (
    <main className="shell">
      {configuration ? (
        <EnvelopeOpening
          configuration={configuration}
          envelope={envelope}
          rsvpEndpoint={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/public/projects/${projectId}/rsvp`}
          rsvpMode="production"
        />
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}
