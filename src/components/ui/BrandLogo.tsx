import Image from "next/image";
import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "h-12 w-12 text-xs",
  md: "h-14 w-14 text-sm",
  lg: "h-24 w-24 text-lg",
} as const;

type BrandLogoProps = {
  src?: string;
  name: string;
  monogram: string;
  onLight?: boolean;
  size?: keyof typeof sizeClasses;
  className?: string;
};

export function BrandLogo({
  src,
  name,
  monogram,
  onLight = false,
  size = "md",
  className,
}: BrandLogoProps) {
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full border border-brand-blue/40 bg-gradient-to-br from-brand-blue/25 to-brand-teal/20 font-bold tracking-wide text-text",
          sizeClasses[size],
          className,
        )}
      >
        {monogram}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border p-1.5",
        onLight ? "bg-white" : "bg-surface-2",
        sizeClasses[size],
        className,
      )}
    >
      <Image
        src={src}
        alt={`${name} logo`}
        width={96}
        height={96}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
