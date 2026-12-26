export type WeddingConfiguration = {
  couple?: {
    brideName?: string;
    groomName?: string;
  };
  weddingDate?: string;
  theme?: {
    primaryColor?: string;
    typography?: string;
    backgroundColor?: string;
  };
  rsvp?: WeddingRSVPConfiguration;
};

export type CustomRSVPQuestion = {
  id: string;
  label: string;
  required: boolean;
};

export type WeddingRSVPConfiguration = {
  title: string;
  welcomeMessage: string;
  fields: {
    phone: boolean;
    email: boolean;
    attendeeCount: boolean;
    guestCategory: boolean;
    mealPreference: boolean;
    dietaryRestrictions: boolean;
    notes: boolean;
  };
  customQuestions: CustomRSVPQuestion[];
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
        backgroundColor:
          configuration.theme?.backgroundColor ?? "rgba(255, 255, 255, 0.56)",
        fontFamily:
          configuration.theme?.typography === "sans-serif"
            ? "Arial, sans-serif"
            : 'Georgia, "Times New Roman", serif',
      }}
    >
      <p className="eyebrow">Wedding Invitation</p>
      <h1>
        {brideName} &amp; {groomName}
      </h1>
      {configuration.weddingDate ? (
        <time className="subtitle" dateTime={configuration.weddingDate}>
          {configuration.weddingDate}
        </time>
      ) : null}
    </article>
  );
}
