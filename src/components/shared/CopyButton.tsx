import { useCallback, useState } from "react";
import type { FC } from "react";
import { copyToClipboard } from "~src/lib/clipboard";

interface Props { text: string; label?: string; className?: string; }

export const CopyButton: FC<Props> = ({ text, label = "复制", className = "" }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(text);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  }, [text]);

  return (
    <button onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
        copied
          ? "bg-success-100 text-success-700 shadow-sm"
          : "bg-cream-100 text-ink-600 hover:bg-cream-200 active:scale-95"
      } ${className}`}>
      {copied ? "✓ 已复制" : label}
    </button>
  );
};

export default CopyButton;
