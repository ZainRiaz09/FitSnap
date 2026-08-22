import { useCallback, useRef, useState } from "react";
import { cn } from "../../utils/cn";

export type BeforeAfterProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  aspect?: string;
};

/**
 * Accessible before/after comparison. Works with pointer drag, click, and
 * arrow keys via the underlying range input.
 */
const BeforeAfter = ({
  beforeSrc,
  afterSrc,
  beforeLabel = "Your photo",
  afterLabel = "AI try-on",
  className,
  aspect = "aspect-[4/5] sm:aspect-[4/3]",
}: BeforeAfterProps) => {
  const [position, setPosition] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, next)));
  }, []);

  return (
    <div className={cn("w-full", className)}>
      <div
        ref={frameRef}
        className={cn(
          "relative overflow-hidden rounded-3xl border border-line bg-muted shadow-lg",
          "touch-none select-none",
          aspect
        )}
        onPointerDown={(event) => {
          draggingRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromClientX(event.clientX);
        }}
        onPointerMove={(event) => {
          if (draggingRef.current) setFromClientX(event.clientX);
        }}
        onPointerUp={(event) => {
          draggingRef.current = false;
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />

        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${position}%` }}
          aria-hidden
        >
          <img
            src={beforeSrc}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ width: `${(100 / Math.max(position, 0.001)) * 100}%`, maxWidth: "none" }}
            loading="lazy"
            decoding="async"
          />
        </div>

        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-primary shadow-sm backdrop-blur">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-brand px-3 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-white shadow-sm">
          {afterLabel}
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
          style={{ left: `${position}%` }}
          aria-hidden
        >
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white shadow-lg">
            <span className="flex gap-[3px]">
              <span className="h-3 w-[2px] rounded-full bg-primary/60" />
              <span className="h-3 w-[2px] rounded-full bg-primary/60" />
            </span>
          </span>
        </div>
      </div>

      <label className="mt-4 block">
        <span className="sr-only">Comparison position</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(position)}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={`Reveal ${afterLabel} versus ${beforeLabel}`}
          className="h-1.5 w-full cursor-ew-resize appearance-none rounded-full bg-muted accent-brand"
        />
      </label>
    </div>
  );
};

export default BeforeAfter;
