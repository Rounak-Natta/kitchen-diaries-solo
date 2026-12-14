import { cn } from "@/lib/utils";

interface CardProps
  extends React.HTMLAttributes<HTMLDivElement> {}

function Card({
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card",
        className
      )}
      {...props}
    />
  );
}

function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "p-4 md:p-5",
        className
      )}
      {...props}
    />
  );
}

export { Card, CardContent };
