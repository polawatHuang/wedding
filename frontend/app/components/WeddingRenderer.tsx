export type WeddingConfiguration = {
  couple?: {
    brideName?: string;
    groomName?: string;
  };
  weddingDate?: string;
  theme?: {
    primaryColor?: string;
    typography?: string;
  };
};

export default function WeddingRenderer({
  configuration,
}: {
  configuration: WeddingConfiguration;
}) {
  const brideName = configuration.couple?.brideName ?? "Bride";
  const groomName = configuration.couple?.groomName ?? "Groom";

  return (
    <article
      className="wedding-renderer"
      style={{
        borderTopColor: configuration.theme?.primaryColor ?? "#C7A86A",
      }}
    >
      <p className="eyebrow">Wedding Invitation</p>
      <h1>{brideName} &amp; {groomName}</h1>
      {configuration.weddingDate ? (
        <time className="subtitle" dateTime={configuration.weddingDate}>
          {configuration.weddingDate}
        </time>
      ) : null}
    </article>
  );
}
