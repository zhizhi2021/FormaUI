export interface FlatDividerProps {
  label?: string;
  align?: "left" | "center" | "right";
  dashed?: boolean;
  className?: string;
}

export function FlatDivider({
  label,
  align = "center",
  dashed = false,
  className = "",
}: FlatDividerProps) {
  const lineClass = dashed
    ? "border-t border-dashed border-surface-3"
    : "border-t border-surface-2";

  if (!label) {
    return <hr className={`w-full border-0 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${lineClass} ${className}`} />;
  }

  return (
    <div
      role="separator"
      className={`flex items-center gap-3 ${className}`}
    >
      {align !== "left" && <span className={`flex-1 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${lineClass}`} />}
      <span className="shrink-0 font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
        {label}
      </span>
      {align !== "right" && <span className={`flex-1 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${lineClass}`} />}
    </div>
  );
}
