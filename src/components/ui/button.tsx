import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1463FF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#1463FF] text-white shadow-[0_6px_18px_-4px_rgba(20,99,255,0.45)] hover:bg-[#0E52DB] active:translate-y-[0.5px]",
        navy: "bg-[#071736] text-white hover:bg-[#0D244D]",
        outline:
          "border border-[#DCE6F7] bg-white text-[#081B3A] hover:bg-[#F4F7FC] hover:border-[#BFD3F5]",
        secondary:
          "bg-[#EEF4FF] text-[#1463FF] hover:bg-[#E0ECFF]",
        ghost:
          "text-[#526484] hover:bg-[#EEF4FF] hover:text-[#081B3A]",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-700",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
