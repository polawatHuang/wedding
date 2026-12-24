"use client";

import { useEffect, useState } from "react";
import WeddingRenderer, {
  type WeddingConfiguration,
} from "../../components/WeddingRenderer";

export default function PublishedWeddingPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [configuration, setConfiguration] = useState<WeddingConfiguration | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(({ projectId }) =>
      fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/public/projects/${projectId}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Wedding not published");
        return response.json();
      })
      .then((data) => setConfiguration(data.configuration))
      .catch(() => setError("This wedding is not published or is unavailable")),
    );
  }, [params]);

  return (
    <main className="shell">
      {configuration ? <WeddingRenderer configuration={configuration} /> : null}
      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}
