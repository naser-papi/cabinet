"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Frame } from "@/components/site/blocks";
import { localize, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Item = {
  slug: string;
  title: string;
  excerpt: string;
  style: string;
  styleTitle: string;
  neighborhood: string;
  cover: string;
  alt: string;
};

export function GalleryBrowser({
  locale,
  dict,
  projects,
  styles,
}: {
  locale: Locale;
  dict: Dictionary;
  projects: Item[];
  styles: { slug: string; title: string }[];
}) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? projects : projects.filter((item) => item.style === active);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <FilterChip current={active} value="all" onSelect={setActive}>
          {dict.gallery.all}
        </FilterChip>
        {styles.map((style) => (
          <FilterChip key={style.slug} current={active} value={style.slug} onSelect={setActive}>
            {style.title}
          </FilterChip>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="mt-10 text-muted-foreground">{dict.gallery.empty}</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {shown.map((project) => (
            <li key={project.slug}>
              <Link href={localize(locale, `gallery/${project.slug}`)} className="group block">
                <Frame
                  src={project.cover}
                  alt={project.alt}
                  className="aspect-[4/5] rounded-[1.5rem] transition-transform duration-500 group-hover:scale-[1.01]"
                />
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Badge>{project.styleTitle}</Badge>
                  <span className="text-sm text-muted-foreground">{project.neighborhood}</span>
                </div>
                <h2 className="mt-2 text-2xl group-hover:text-brass">
                  {project.title}
                </h2>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{project.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  current,
  value,
  onSelect,
  children,
}: {
  current: string;
  value: string;
  onSelect: (value: string) => void;
  children: React.ReactNode;
}) {
  const selected = current === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
      )}
      aria-pressed={selected}
    >
      {children}
    </button>
  );
}
