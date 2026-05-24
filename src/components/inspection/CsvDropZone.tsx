import { useCallback, useRef, useState } from "react";
import type { DragEvent, FC } from "react";
import type { CsvParseResult } from "~src/parser/csv-parser";
import { parseCsvFile } from "~src/parser/csv-parser";

interface Props { onParsed: (r: CsvParseResult) => void; onError: (m: string) => void; }
type DragState = "idle" | "dragover" | "processing" | "done" | "error";

export const CsvDropZone: FC<Props> = ({ onParsed, onError }) => {
  const [dragState, setDragState] = useState<DragState>("idle");
  const [fileName, setFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setFileName(file.name); setDragState("processing"); setErrorMessage("");
    try {
      const result = await parseCsvFile(file);
      setDragState("done"); onParsed(result);
      setTimeout(() => setDragState("idle"), 1500);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "文件解析失败");
      setDragState("error"); onError(err instanceof Error ? err.message : "");
    }
  }, [onParsed, onError]);

  const borderBg = {
    idle: "border-cream-200 bg-white hover:border-brand-300 hover:bg-brand-50/30",
    dragover: "border-brand-400 bg-brand-50 scale-[1.01] shadow-card",
    processing: "border-brand-200 bg-brand-50/30",
    done: "border-success-400 bg-success-50",
    error: "border-danger-400 bg-danger-50",
  }[dragState];

  return (
    <div className="p-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragState("dragover"); }}
        onDragLeave={(e) => { e.preventDefault(); setDragState("idle"); }}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) processFile(f); }}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed py-12 px-4 cursor-pointer transition-all duration-300 ${borderBg}`}>
        <input ref={fileInputRef} type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ""; }} className="hidden" />

        {dragState === "processing" ? (
          <><div className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-500" />
            <p className="text-sm font-bold text-ink-600">解析中...</p>
            <p className="text-xs text-ink-400">{fileName}</p></>
        ) : dragState === "done" ? (
          <><div className="text-4xl">✅</div>
            <p className="text-sm font-bold text-success-700">解析完成</p>
            <p className="text-xs text-success-600">{fileName}</p></>
        ) : dragState === "error" ? (
          <><div className="text-4xl">🍃</div>
            <p className="text-sm font-bold text-danger-700">解析失败</p>
            <p className="text-xs text-danger-600 max-w-xs text-center">{errorMessage}</p>
            <p className="text-xs text-ink-400 mt-1">点击重试或拖入新的 CSV 文件</p></>
        ) : (
          <><div className="text-5xl mb-1">📂</div>
            <p className="text-sm font-bold text-ink-600">
              {dragState === "dragover" ? "✨ 松开以上传" : "拖入 Meta Ads CSV 文件"}
            </p>
            <p className="text-xs text-ink-400">或点击选择 · .csv · 最多 10,000 行</p></>
        )}
      </div>
    </div>
  );
};

export default CsvDropZone;
