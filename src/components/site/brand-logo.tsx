import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/brand/logo.png"
      alt=""
      width={195}
      height={150}
      priority={priority}
      className={cn("h-10 w-auto", className)}
    />
  );
}
