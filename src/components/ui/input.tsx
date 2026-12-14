import * as React from "react";

import { cn } from "@/lib/utils";

type Props =
  React.InputHTMLAttributes<HTMLInputElement>;

function Input({
  className,
  ...props
}: Props) {
  return (
    <input
      className={cn(
        [
          "flex h-10 w-full rounded-md",
          "border border-input",
          "bg-card",
          "px-3",
          "text-sm",
          "text-foreground",
          "outline-none",
          "transition-colors duration-150",
          "placeholder:text-muted-foreground",
          "focus:border-primary",
          "focus:ring-2",
          "focus:ring-primary/10",
        ],
        className
      )}
      {...props}
    />
  );
}

export { Input };
