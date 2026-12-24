import type { CSSProperties } from "react";

export type SkeletonVariant = "line" | "pill" | "circle" | "card";

export interface FlatSkeletonProps {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  className?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  line: "h-3.5 w-full rounded-full",
  pill: "h-7 w-24 rounded-full",
  circle: "h-10 w-10 rounded-full shrink-0",
  card: "h-24 w-full rounded-2xl",
};

export function FlatSkeleton({
  variant = "line",
  width,
  height,
  className = "",
}: FlatSkeletonProps) {
  const style: CSSProperties = {};
  if (width !== undefined) style.width = width;
  if (height !== undefined) style.height = height;

  return (
    <span
      aria-hidden="true"
      style={style}
      className={`forma-skeleton-pulse block bg-surface-2 ${VARIANT_CLASSES[variant]} ${className}`}
    />
  );
}
