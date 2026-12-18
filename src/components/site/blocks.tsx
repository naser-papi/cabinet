import Image from "next/image";
import { cn } from "@/lib/utils";

export function Frame({
  src,
  alt,
  className,
  priority = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  lede,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mx-auto max-w-6xl px-5 pt-10 md:px-8 md:pt-16">
      {eyebrow ? <p className="text-sm font-medium text-brass">{eyebrow}</p> : null}
      <h1 className="mt-3 max-w-4xl text-4xl md:text-6xl">{title}</h1>
      {lede ? (
        <p className="mt-5 max-w-2xl text-xl leading-9 text-muted-foreground">{lede}</p>
      ) : null}
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lede,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="text-sm font-medium text-brass">{eyebrow}</p> : null}
      <h2 className="mt-3 text-4xl md:text-5xl">{title}</h2>
      {lede ? <p className="mt-4 text-lg leading-8 text-muted-foreground">{lede}</p> : null}
    </div>
  );
}
