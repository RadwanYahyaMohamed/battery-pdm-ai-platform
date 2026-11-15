import { AlertTriangle } from "lucide-react";

/** Inline error message for a card whose service call failed. */
export function ErrorNote({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-inner bg-fault-soft p-4 text-sm">
      <AlertTriangle
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-fault-text"
        strokeWidth={1.75}
      />
      <div className="min-w-0">
        <p className="font-semibold text-fault-text">Could not load data</p>
        <p className="mt-0.5 break-words text-fg-muted">{error.message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded-pill bg-fg px-3 py-1.5 text-xs font-semibold text-surface"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
