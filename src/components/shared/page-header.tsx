import { cn } from "@/lib/utils";

interface Props {
  title: string;

  description?: string;

  action?: React.ReactNode;

  className?: string;
}

function PageHeader({
  title,
  description,
  action,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-center md:justify-between",
        className
      )}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex flex-wrap items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
