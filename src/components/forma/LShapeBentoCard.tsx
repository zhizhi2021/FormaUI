import type { ReactNode } from "react";

export interface LShapeBentoCardProps {
  main: ReactNode;
  satellite: ReactNode;
  satelliteTone?: "accent" | "ink" | "surface-2";
  onSatelliteClick?: () => void;
  satelliteLabel?: string;
  className?: string;
}

const SATELLITE_TONE_CLASSES = {
  accent: "bg-accent text-accent-fg",
  ink: "bg-ink text-bg",
  "surface-2": "bg-surface-2 text-ink",
} as const;

export function LShapeBentoCard({
  main,
  satellite,
  satelliteTone = "accent",
  onSatelliteClick,
  satelliteLabel = "查看高亮指标",
  className = "",
}: LShapeBentoCardProps) {
  const satelliteInner = onSatelliteClick ? (
    <button
      type="button"
      onClick={onSatelliteClick}
      aria-label={satelliteLabel}
      className={[
        "relative z-10 flex h-full w-full forma-action cursor-pointer flex-col justify-between rounded-[24px] p-4 text-left hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        SATELLITE_TONE_CLASSES[satelliteTone],
      ].join(" ")}
    >
      {satellite}
    </button>
  ) : (
    <div
      className={[
        "relative z-10 flex h-full w-full flex-col justify-between rounded-[24px] p-4",
        SATELLITE_TONE_CLASSES[satelliteTone],
      ].join(" ")}
    >
      {satellite}
    </div>
  );

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="relative flex-1 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <div className="flex h-full flex-col justify-between sm:pr-[186px]">
          {main}
        </div>

        {/* Desktop interlocking bottom-right L-bay (R=24 + 12px gap = R=36) */}
        <div
          className={[
            "absolute right-0 bottom-0 hidden h-[126px] w-[186px] rounded-tl-[36px] bg-bg pt-3 pl-3 sm:block",
            "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
            "before:pointer-events-none before:absolute before:bottom-0 before:-left-7 before:z-0 before:h-7 before:w-7 before:rounded-br-[28px] before:shadow-[10px_10px_0_10px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
            "after:pointer-events-none after:absolute after:right-0 after:-top-7 after:z-0 after:h-7 after:w-7 after:rounded-br-[28px] after:shadow-[10px_10px_0_10px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
          ].join(" ")}
        >
          {satelliteInner}
        </div>
      </div>

      {/* Mobile stacked satellite */}
      <div className="sm:hidden">{satelliteInner}</div>
    </div>
  );
}
