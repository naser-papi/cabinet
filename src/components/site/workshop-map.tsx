export function WorkshopMap({
  lat,
  lng,
  locale,
  title,
  openLabel,
}: {
  lat: number;
  lng: number;
  locale: string;
  title: string;
  openLabel: string;
}) {
  const query = `${lat},${lng}`;
  const embedSrc = `https://maps.google.com/maps?output=embed&q=${query}&t=m&hl=${locale === "fa" ? "fa" : "en"}&z=17`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <div>
      <div className="overflow-hidden rounded-[1.75rem] bg-secondary">
        <iframe
          title={title}
          src={embedSrc}
          className="h-[22rem] w-full border-0 md:h-[28rem]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <a
        href={mapsHref}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-block text-brass hover:text-foreground"
      >
        {openLabel}
      </a>
    </div>
  );
}
