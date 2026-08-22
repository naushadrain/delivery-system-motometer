"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Drop zone around a real `<input type="file">`. Fully controlled — the
 * chosen file lives in the parent's state (`file` / `onFileChange`), not
 * inside this component, so both click-to-browse and drag-and-drop go
 * through the same `onFileChange` call instead of relying on assigning a
 * dropped `FileList` onto the native input (unreliable across browsers).
 *
 * Shows an upload prompt when empty, then the filename, size and (for images,
 * with `preview`) a thumbnail once a file is chosen.
 */
export function FileUpload({
    id,
    accept,
    formats,
    maxSize,
    preview = false,
    disabled = false,
    file,
    onFileChange,
}: {
    id: string;
    accept?: string;
    /** Supported formats, e.g. "PNG or JPG". */
    formats: string;
    /** Size ceiling, e.g. "2 MB". */
    maxSize: string;
    /** Render an image thumbnail once a file is picked. */
    preview?: boolean;
    disabled?: boolean;
    file: File | null;
    onFileChange: (file: File | null) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const previewUrl = useMemo(() => {
        if (!preview || !file || !file.type.startsWith("image/")) return null;
        return URL.createObjectURL(file);
    }, [file, preview]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    // Without this, a drop that lands a pixel outside the dropzone (very easy
    // mid-drag) falls through to the browser's default behaviour: it
    // navigates the whole tab to render the dropped file, which looks like
    // the app crashing to a blank page and the file never reaches React.
    useEffect(() => {
        function blockNativeFileOpen(event: DragEvent) {
            event.preventDefault();
        }

        window.addEventListener("dragover", blockNativeFileOpen);
        window.addEventListener("drop", blockNativeFileOpen);

        return () => {
            window.removeEventListener("dragover", blockNativeFileOpen);
            window.removeEventListener("drop", blockNativeFileOpen);
        };
    }, []);

    function handleDrop(event: React.DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setDragging(false);

        if (disabled) return;

        const dropped = event.dataTransfer.files;
        if (dropped.length === 0) return;

        onFileChange(dropped[0]);
    }

    function clear() {
        if (inputRef.current) inputRef.current.value = "";
        onFileChange(null);
    }

    return (
        <div
            onDragOver={(event) => {
                event.preventDefault();
                if (!disabled) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
                "rounded-xl border border-dashed border-slate-300 bg-slate-50/70 transition-colors focus-within:border-[#2A6CE7] focus-within:ring-3 focus-within:ring-[#2A6CE7]/15 dark:border-slate-700 dark:bg-slate-900/30",
                !disabled &&
                    !file &&
                    "hover:border-[#2A6CE7]/60 hover:bg-[#2A6CE7]/[0.03]",
                dragging && "border-[#2A6CE7] bg-[#2A6CE7]/5",
                file && "border-solid border-slate-200 bg-white dark:bg-[#0E1A2B]",
                disabled && "opacity-60"
            )}
        >
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                disabled={disabled}
                className="sr-only"
                onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            />

            {file ? (
                <div className="flex items-center gap-3 p-3">
                    {previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not a remote asset
                        <img
                            src={previewUrl}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                    ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2A6CE7]/10 text-[#2A6CE7] dark:bg-[#2A6CE7]/15 dark:text-[#6BA5FF]">
                            <FileText className="h-5 w-5" />
                        </span>
                    )}

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                            {file.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {formatSize(file.size)}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={disabled}
                            onClick={() => inputRef.current?.click()}
                            className="text-[#2A6CE7] hover:text-[#1F5AC9] dark:text-[#6BA5FF]"
                        >
                            Change
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={disabled}
                            onClick={clear}
                            aria-label={`Remove ${file.name}`}
                            className="text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <label
                    htmlFor={id}
                    className={cn(
                        "flex flex-col items-center gap-2 px-4 py-6 text-center",
                        disabled ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                        <UploadCloud className="h-[18px] w-[18px] text-[#2A6CE7] dark:text-[#6BA5FF]" />
                    </span>

                    <span className="text-sm text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-[#2A6CE7] dark:text-[#6BA5FF]">
                            Click to upload
                        </span>{" "}
                        or drag and drop
                    </span>

                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        {formats} · up to {maxSize}
                    </span>
                </label>
            )}
        </div>
    );
}
