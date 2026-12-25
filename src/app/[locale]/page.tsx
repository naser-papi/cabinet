import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Frame, SectionHeading } from "@/components/site/blocks";
import { KenBurns, Reveal } from "@/components/site/motion";
import { getArticles, getFaqs, getNotes, getPage, getProjects, getSteps, getStyles } from "@/lib/content";
import { getDictionary, isLocale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const home = getPage(locale, "home");
  return { description: home.lede };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const home = getPage(locale, "home");
  const styles = getStyles(locale);
  const projects = getProjects(locale).filter((project) => project.featured);
  const articles = getArticles(locale).slice(0, 2);
  const steps = getSteps(locale);
  const faqs = getFaqs(locale);
  const note = getNotes(locale)[0];
  const styleName = new Map(styles.map((style) => [style.slug, style.title]));

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-end gap-8 px-5 pt-6 md:grid-cols-12 md:px-8 md:pt-12">
        <div className="order-2 md:order-1 md:col-span-5 md:pb-6">
          <p className="text-sm font-medium text-brass">{home.eyebrow}</p>
          <h1 className="mt-4 text-4xl md:text-6xl">{home.title}</h1>
          <p className="mt-5 text-xl leading-9 text-muted-foreground">{home.lede}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={localize(locale, "gallery")} className={buttonVariants({ size: "lg" })}>
              {dictionary.hero.primary}
            </Link>
            <Link
              href={localize(locale, "order")}
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              {dictionary.hero.secondary}
            </Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-[1.75rem] md:order-2 md:col-span-7 md:aspect-[5/6]">
          <KenBurns
            src={home.image}
            alt={home.imageAlt}
            priority
            sizes="(min-width: 768px) 58vw, 100vw"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-12 md:px-8 md:py-24">
        <Reveal className="md:col-span-7">
          <p className="text-2xl leading-10 md:text-3xl md:leading-snug">{home.body}</p>
        </Reveal>
        <dl className="flex flex-col gap-3 md:col-span-5">
          {home.stats.map((stat) => (
            <Reveal key={stat.label}>
              <div className="flex items-center gap-5 rounded-2xl bg-secondary px-5 py-4">
                <dt className="font-display text-4xl text-brass">{stat.value}</dt>
                <dd className="text-base leading-7">{stat.label}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="py-4">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SectionHeading title={dictionary.sections.styles} lede={dictionary.sections.stylesLede} />
        </div>
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible md:px-8 [&::-webkit-scrollbar]:hidden">
          {styles.map((style) => (
            <Link
              key={style.slug}
              href={localize(locale, `styles/${style.slug}`)}
              className="group w-[84%] shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-card sm:w-[46%] md:w-auto"
            >
              <Frame
                src={style.cover}
                alt={style.alt}
                className="aspect-[4/5]"
                sizes="(min-width: 768px) 30vw, 84vw"
              />
              <div className="px-4 py-5">
                <h3 className="text-2xl group-hover:text-brass">{style.title}</h3>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{style.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading title={dictionary.sections.work} lede={dictionary.sections.workLede} />
          <Link href={localize(locale, "gallery")} className={buttonVariants({ variant: "outline" })}>
            {dictionary.sections.allWork}
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {projects.map((project, index) => (
            <li key={project.slug} className={index === 0 ? "sm:col-span-2" : undefined}>
              <Link href={localize(locale, `gallery/${project.slug}`)} className="group block">
                <Frame
                  src={project.cover}
                  alt={project.alt}
                  className={cn(
                    "rounded-[1.5rem]",
                    index === 0 ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[4/5]",
                  )}
                  sizes={index === 0 ? "(min-width: 768px) 70vw, 100vw" : "(min-width: 768px) 35vw, 100vw"}
                />
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Badge>{project.styleLabel || styleName.get(project.style)}</Badge>
                  <span className="text-sm text-muted-foreground">{project.neighborhood}</span>
                </div>
                <h3 className="mt-2 text-3xl group-hover:text-brass">
                  {project.title}
                </h3>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-card py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SectionHeading title={dictionary.sections.process} lede={dictionary.sections.processLede} />
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((step) => (
              <li key={step.slug} className="border-t border-border pt-4">
                <p dir="ltr" className="font-display text-3xl text-brass">
                  {String(step.order).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-2xl">{step.title}</h3>
                <p className="mt-1 text-base font-medium text-brass">{step.days}</p>
                <p className="mt-3 text-base leading-7 text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
          <Link href={localize(locale, "process")} className={cn(buttonVariants({ variant: "outline" }), "mt-8")}>
            {dictionary.nav.process}
          </Link>
        </div>
      </section>

      {note ? (
        <section className="bg-quote text-primary-foreground">
          <div className="mx-auto grid max-w-6xl items-end gap-6 px-5 py-14 md:grid-cols-12 md:px-8 md:py-20">
            <p aria-hidden className="font-display text-7xl leading-none text-quote-soft md:col-span-2 md:text-8xl">
              {locale === "fa" ? "«" : "“"}
            </p>
            <blockquote className="md:col-span-10">
              <p className="text-3xl leading-snug md:text-5xl">{note.body}</p>
              <footer className="mt-8 text-lg text-quote-soft">
                {note.name}
                <span className="px-2">·</span>
                {note.place}
              </footer>
            </blockquote>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading title={dictionary.sections.journal} lede={dictionary.sections.journalLede} />
          <Link href={localize(locale, "journal")} className={buttonVariants({ variant: "outline" })}>
            {dictionary.sections.allJournal}
          </Link>
        </div>
        <ul className="mt-10 grid gap-8 md:grid-cols-2">
          {articles.map((article) => (
            <li key={article.slug}>
              <Link href={localize(locale, `journal/${article.slug}`)} className="group block">
                <Frame src={article.cover} alt={article.alt} className="aspect-[16/10] rounded-[1.5rem]" />
                <p className="mt-4 text-base text-muted-foreground">{article.date}</p>
                <h3 className="mt-2 text-3xl group-hover:text-brass">
                  {article.title}
                </h3>
                <p className="mt-2 leading-7 text-muted-foreground">{article.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-16 md:px-8 md:pb-24">
        <SectionHeading title={dictionary.sections.faq} />
        <Accordion type="single" collapsible className="mt-6">
          {faqs.map((faq) => (
            <AccordionItem key={faq.slug} value={faq.slug}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.body}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
        <div className="rounded-[1.75rem] bg-secondary px-6 py-10 md:px-10">
          <h2 className="max-w-xl text-4xl">{home.closeTitle}</h2>
          <p className="mt-4 max-w-xl text-lg leading-8">{home.closeLede}</p>
          <Link href={localize(locale, "order")} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
            {dictionary.nav.order}
          </Link>
        </div>
      </section>
    </div>
  );
}
