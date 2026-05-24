import type { FC, ReactNode } from "react";

interface Props {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export const EmptyState: FC<Props> = ({
  icon = "📂", title, description, action,
}) => (
  <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
    <div className="text-5xl mb-1">{icon}</div>
    <h3 className="text-base font-bold text-ink-700">{title}</h3>
    {description && (
      <p className="text-sm text-ink-500 max-w-xs leading-relaxed">{description}</p>
    )}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

export default EmptyState;
