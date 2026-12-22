import Link from "next/link";
import { BrandLogo } from "@/components/site/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <div className="flex justify-center">
        <BrandLogo className="h-14" />
      </div>
      <h1 className="mt-4 text-4xl font-semibold">404</h1>
      <Link href="/fa" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
        طاها دکور
      </Link>
    </div>
  );
}
