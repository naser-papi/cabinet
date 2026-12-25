"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CarouselSlide = {
  src: string;
  alt: string;
  caption: string;
};

export function ImageCarousel({
  slides,
  label,
  previousLabel,
  nextLabel,
  dir = "ltr",
}: {
  slides: CarouselSlide[];
  label: string;
  previousLabel: string;
  nextLabel: string;
  dir?: "rtl" | "ltr";
}) {
  const [index, setIndex] = useState(0);
  const labelId = useId();
  const regionRef = useRef<HTMLDivElement>(null);
  const count = slides.length;
  const slide = slides[index];

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex((next + count) % count);
    },
    [count],
  );

  if (!slide) return null;

  const PreviousIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = dir === "rtl" ? ChevronLeft : ChevronRight;

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      tabIndex={0}
      className="outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(dir === "rtl" ? index - 1 : index + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(dir === "rtl" ? index + 1 : index - 1);
        }
      }}
    >
      <p id={labelId} className="sr-only">
        {label}
      </p>
      <div className="relative overflow-hidden rounded-[1.75rem] bg-secondary">
        <div className="relative aspect-[4/5] sm:aspect-[16/10]">
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            sizes="(min-width: 768px) 70vw, 100vw"
            className="object-contain"
            priority={index === 0}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/55 to-transparent p-4">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label={previousLabel}
            onClick={() => go(index - 1)}
          >
            <PreviousIcon />
          </Button>
          <p dir="ltr" className="rounded-full bg-black/45 px-3 py-1 text-sm text-white" aria-live="polite">
            {index + 1} / {count}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label={nextLabel}
            onClick={() => go(index + 1)}
          >
            <NextIcon />
          </Button>
        </div>
      </div>
      <p className="mt-4 max-w-3xl text-lg leading-8">{slide.caption}</p>
      <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
        {slides.map((item, itemIndex) => (
          <button
            key={item.src}
            type="button"
            aria-label={item.alt}
            aria-current={itemIndex === index ? "true" : undefined}
            onClick={() => setIndex(itemIndex)}
            className={cn(
              "relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              itemIndex === index ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100",
            )}
          >
            <Image src={item.src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
