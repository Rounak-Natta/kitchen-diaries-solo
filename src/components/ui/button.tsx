import * as React from "react";

import { Slot } from "@radix-ui/react-slot";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center",
    "transition-colors duration-150",
    "font-medium",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "whitespace-nowrap",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-primary/90",

        secondary:
          "border border-border bg-card hover:bg-muted text-foreground",

        ghost:
          "hover:bg-muted text-muted-foreground hover:text-foreground",

        destructive:
          "bg-destructive text-white hover:bg-red-700",
      },

      size: {
        sm: "h-8 px-3 text-xs rounded-lg gap-1.5",

        default:
          "h-10 px-4 text-sm rounded-md gap-2",

        lg: "h-11 px-5 text-sm rounded-md gap-2",

        icon:
          "size-9 rounded-md",
      },
    },

    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

interface Props
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: Props) {
  const Comp = asChild
    ? Slot
    : "button";

  return (
    <Comp
      className={cn(
        buttonVariants({
          variant,
          size,
        }),
        className
      )}
      {...props}
    />
  );
}

export {
  Button,
  buttonVariants,
};
