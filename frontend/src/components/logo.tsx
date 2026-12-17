import { useId } from "react";
import { cn } from "@/lib/utils";

/** NEXUS BANK hexagon mark with the geometric "N" glyph. */
export function LogoMark({ className }: { className?: string }) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="2"
          x2="28"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <path
        d="M16 1.8 L28.2 8.9 V23.1 L16 30.2 L3.8 23.1 V8.9 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M11 22V10h2.8l4.4 7V10H21v12h-2.8l-4.4-7V22H11z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Full brand lockup: mark + NEXUS BANK wordmark. Inherits text color. */
export function Logo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn("h-8 w-8", markClassName)} />
      <span className="text-[15px] font-bold leading-none tracking-[0.16em]">
        NEXUS<span className="ml-1.5 font-light">BANK</span>
      </span>
    </span>
  );
}
