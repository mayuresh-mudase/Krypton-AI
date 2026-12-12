import React from "react";
import { cn } from "@/lib/utils";

interface KryptonLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
}

export function KryptonLogo({
  variant = "dark",
  showTagline = false,
  className,
}: KryptonLogoProps) {
  const isLightText = variant === "light";

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="9"
          fill={isLightText ? "#0E2552" : "#EEF4FF"}
          stroke={isLightText ? "#1E3F82" : "#D4E3FF"}
          strokeWidth="1.2"
        />
        <rect x="8.5" y="8" width="5.5" height="20" rx="2" fill="#3B82F6" />
        <path
          d="M15.5 18L24.5 8.5C25.2 7.8 26.4 8.3 26.4 9.3V11.8C26.4 12.3 26.2 12.8 25.8 13.2L19.6 19.6L26 26.1C26.3 26.5 26.5 27 26.5 27.5V27.6C26.5 28.5 25.3 29 24.6 28.3L15.5 19.2V18Z"
          fill="#1463FF"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "text-base font-bold tracking-tight",
            isLightText ? "text-white" : "text-[#081B3A]"
          )}
        >
          Krypton <span className="text-[#3B82F6]">AI</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[10px] font-medium tracking-wide",
              isLightText ? "text-slate-300" : "text-[#526484]"
            )}
          >
            Career Intelligence
          </span>
        )}
      </div>
    </div>
  );
}
