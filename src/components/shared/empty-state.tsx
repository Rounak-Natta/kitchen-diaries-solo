import { Inbox } from "lucide-react";

interface Props {
  title?: string;

  description?: string;

  action?: React.ReactNode;
}

function EmptyState({
  title = "No data found",
  description = "There is nothing here yet.",
  action,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-5 flex size-12 items-center justify-center rounded-lg bg-muted">
        <Inbox
          size={22}
          className="text-muted-foreground"
        />
      </div>

      <h3 className="text-lg font-semibold tracking-tight">
        {title}
      </h3>

      <p className="text-muted-foreground text-sm mt-2 max-w-sm">
        {description}
      </p>

      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
