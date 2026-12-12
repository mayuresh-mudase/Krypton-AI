import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[96px] w-full rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5 text-sm text-[#081B3A] placeholder:text-[#8A9BB8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1463FF]/30 focus-visible:border-[#1463FF] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export { Textarea };
