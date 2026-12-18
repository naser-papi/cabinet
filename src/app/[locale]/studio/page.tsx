import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { leaveStudio, setOrderStatus } from "@/lib/actions";
import { PageIntro } from "@/components/site/blocks";
import { StudioLogin } from "@/components/site/studio-login";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { getDictionary, isLocale } from "@/lib/i18n";
import { statuses } from "@/lib/order-schema";
import { isStudioAuthed, studioPassword } from "@/lib/studio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const authed = await isStudioAuthed();

  let orders: Awaited<ReturnType<typeof prisma.cabinetOrder.findMany>> = [];
  let unavailable = false;
  if (authed) {
    try {
      orders = await prisma.cabinetOrder.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      });
    } catch {
      unavailable = true;
    }
  }

  return (
    <div className="pb-20">
      <PageIntro title={dictionary.studio.title} lede={dictionary.studio.lede} />
      <div className="mx-auto mt-10 max-w-3xl px-5 md:px-8">
        {!studioPassword() ? <p className="text-muted-foreground">{dictionary.studio.missing}</p> : null}
        {studioPassword() && !authed ? <StudioLogin locale={locale} dict={dictionary} /> : null}
        {authed ? (
          <div>
            <form action={leaveStudio}>
              <input type="hidden" name="locale" value={locale} />
              <Button type="submit" variant="outline" size="sm">
                {dictionary.studio.logout}
              </Button>
            </form>
            {unavailable ? (
              <p className="mt-8 text-destructive">{dictionary.order.unavailable}</p>
            ) : null}
            {!unavailable && orders.length === 0 ? (
              <p className="mt-8 text-muted-foreground">{dictionary.studio.empty}</p>
            ) : null}
            <ul className="mt-8 space-y-4">
              {orders.map((order) => (
                <li key={order.id} className="rounded-3xl bg-card p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-xl tracking-[0.14em]">{order.reference}</p>
                    <time className="text-sm text-muted-foreground">
                      {new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(order.createdAt)}
                    </time>
                  </div>
                  <p className="mt-3 font-medium">
                    {order.name}
                    <span className="px-2 text-muted-foreground">·</span>
                    <span dir="ltr">{order.phone}</span>
                  </p>
                  <p className="mt-1 text-sm leading-7 text-muted-foreground">
                    {order.city}
                    {" · "}
                    {dictionary.options.space[order.space as keyof typeof dictionary.options.space] ?? order.space}
                    {" · "}
                    {dictionary.options.style[order.style as keyof typeof dictionary.options.style] ?? order.style}
                    {" · "}
                    {dictionary.options.material[order.material as keyof typeof dictionary.options.material] ?? order.material}
                    {" · "}
                    {dictionary.options.size[order.size as keyof typeof dictionary.options.size] ?? order.size}
                  </p>
                  {order.notes ? <p className="mt-3 text-sm leading-7">{order.notes}</p> : null}
                  <form action={setOrderStatus} className="mt-4 flex items-center gap-3">
                    <input type="hidden" name="id" value={order.id} />
                    <select
                      name="status"
                      defaultValue={order.status}
                      className="h-10 rounded-full border border-input bg-background px-3 text-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {dictionary.options.status[status]}
                        </option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" variant="outline">
                      {dictionary.studio.save}
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
