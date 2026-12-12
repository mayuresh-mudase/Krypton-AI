import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2 text-sm text-[#081B3A] placeholder:text-[#8A9BB8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1463FF]/30 focus-visible:border-[#1463FF] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
