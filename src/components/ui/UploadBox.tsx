import { useCallback, useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { ImagePlus, UploadCloud } from "lucide-react";
import { cn } from "../../utils/cn";

const MAX_MB = 12;

export type UploadBoxProps = {
  onFile: (file: File) => void;
  accept?: string;
  title?: string;
  description?: string;
  hint?: ReactNode;
  /** Fills the parent instead of using its own aspect ratio. */
  fill?: boolean;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
};

/**
 * Drag-and-drop image drop zone with keyboard support and inline validation.
 * Shared by Quick Try-On and Virtual Studio so upload feels identical everywhere.
 */
const UploadBox = ({
  onFile,
  accept = "image/*",
  title = "Upload your photo",
  description = "Drag and drop, or browse from your device",
  hint,
  fill = false,
  compact = false,
  disabled = false,
  className,
}: UploadBoxProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept_ = accept;

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;
      if (accept_.includes("image") && !file.type.startsWith("image/")) {
        setError("That file isn’t an image. Please use a JPG, PNG, or WEBP.");
        return;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`Image is larger than ${MAX_MB}MB. Try a smaller file.`);
        return;
      }
      setError(null);
      onFile(file);
    },
    [accept_, onFile]
  );

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(event.dataTransfer.files);
  };

  const open = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div className={cn("flex w-full flex-col gap-2", fill && "h-full", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-describedby={`${inputId}-hint`}
        onClick={open}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "group relative flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed text-center transition-all duration-300 ease-out-expo",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
          compact ? "px-4 py-6" : "px-6 py-10 sm:py-14",
          fill ? "min-h-0 flex-1" : "",
          isDragging
            ? "border-brand bg-brand-soft"
            : "border-line-strong bg-subtle hover:border-brand/50 hover:bg-brand-soft/40",
          disabled && "cursor-not-allowed opacity-60"
        )}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-2xl transition-transform duration-300 ease-out-expo",
            compact ? "h-10 w-10" : "h-14 w-14",
            isDragging ? "bg-brand text-white" : "bg-surface text-brand shadow-sm group-hover:-translate-y-0.5"
          )}
          aria-hidden
        >
          {isDragging ? <UploadCloud size={compact ? 18 : 24} /> : <ImagePlus size={compact ? 18 : 24} />}
        </span>

        <span className="px-2">
          <span className={cn("block font-semibold text-primary", compact ? "text-sm" : "text-base")}>
            {isDragging ? "Drop to upload" : title}
          </span>
          <span className={cn("mt-1 block text-secondary", compact ? "text-xs" : "text-sm")}>
            {description}
          </span>
        </span>

        {!compact ? (
          <span className="text-xs font-medium text-muted">
            JPG, PNG or WEBP · up to {MAX_MB}MB
          </span>
        ) : null}

        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="lm-helper">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default UploadBox;
