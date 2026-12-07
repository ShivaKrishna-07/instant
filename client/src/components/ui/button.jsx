import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Pill buttons as in the film: ink for the main action, the blue accent only where one action matters most,
// a soft lift on hover and a springy squeeze on press.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold tracking-[-0.01em] cursor-pointer select-none ring-offset-background transition-[transform,background-color,box-shadow,color,opacity] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.96]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-ink hover:-translate-y-px",
        destructive: "bg-destructive-deep text-white hover:bg-destructive shadow-end",
        outline: "border border-border bg-card text-foreground shadow-card hover:bg-muted",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70",
        ghost: "text-ink-soft hover:bg-muted hover:text-foreground",
        link: "text-brand underline-offset-4 hover:underline",
        brand: "bg-brand text-brand-foreground hover:bg-brand-deep shadow-brand hover:-translate-y-px",
        google: "bg-card text-card-foreground border border-border shadow-card hover:bg-surface hover:shadow-lift-soft",
        send: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-ink hover:scale-105",
        icon: "text-ink-soft hover:bg-muted hover:text-foreground",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4",
        lg: "h-12 px-7 text-base",
        xl: "h-14 px-9 text-base",
        icon: "h-10 w-10",
        iconSm: "h-9 w-9",
        iconLg: "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);


const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
