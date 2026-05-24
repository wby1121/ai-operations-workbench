import type { FC } from "react";

interface Props { lines?: number; statusText?: string; variant?: "lines" | "spinner"; }

export const LoadingSkeleton: FC<Props> = ({
  lines = 4, statusText, variant = "lines",
}) => (
  <div className="space-y-4 p-4">
    {statusText && (
      <p className="text-sm text-ink-400 font-medium animate-pulse">{statusText}</p>
    )}
    {variant === "spinner" ? (
      <div className="flex items-center justify-center py-10">
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-cream-200 border-t-brand-500" />
      </div>
    ) : (
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className="h-4 animate-pulse rounded-full bg-cream-200"
            style={{ width: `${88 - i * 10}%` }} />
        ))}
      </div>
    )}
  </div>
);

export default LoadingSkeleton;
