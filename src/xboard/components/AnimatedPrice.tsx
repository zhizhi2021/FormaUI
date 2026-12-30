import { AnimatedMetric } from "../../components/forma";

export interface AnimatedPriceProps {
  /** Amount in cents (Xboard convention: 1800 => ¥18.00) */
  cents: number | null | undefined;
  symbol?: string;
  prefix?: string;
  duration?: number;
  delayMs?: number;
  className?: string;
}

export function AnimatedPrice({
  cents,
  symbol = "¥",
  prefix = "",
  duration = 460,
  delayMs = 0,
  className = "",
}: AnimatedPriceProps) {
  return (
    <AnimatedMetric
      value={cents}
      mode="currency"
      symbol={symbol}
      prefix={prefix}
      duration={duration}
      delayMs={delayMs}
      className={className}
    />
  );
}

export interface AnimatedBytesProps {
  bytes: number;
  duration?: number;
  delayMs?: number;
  className?: string;
}

export function AnimatedBytes({
  bytes,
  duration = 520,
  delayMs = 0,
  className = "",
}: AnimatedBytesProps) {
  return (
    <AnimatedMetric
      value={bytes}
      mode="bytes"
      duration={duration}
      delayMs={delayMs}
      className={className}
    />
  );
}

export interface AnimatedCountProps {
  value: number;
  suffix?: string;
  duration?: number;
  delayMs?: number;
  className?: string;
}

export function AnimatedCount({
  value,
  suffix = "",
  duration = 460,
  delayMs = 0,
  className = "",
}: AnimatedCountProps) {
  return (
    <AnimatedMetric
      value={value}
      mode="count"
      suffix={suffix}
      duration={duration}
      delayMs={delayMs}
      className={className}
    />
  );
}
