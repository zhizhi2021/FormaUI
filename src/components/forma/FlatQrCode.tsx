import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { FlatCopyPill } from "./FlatCopyPill";

export interface FlatQrCodeProps {
  value: string;
  label?: string;
  size?: number;
  hideCopy?: boolean;
  copyLabel?: string;
  copyText?: string;
  copiedText?: string;
  className?: string;
}

/**
 * 100% local, offline-capable ISO-18004 scannable QR code on DPR canvas inside a clean white quiet-zone frame.
 */
export function FlatQrCode({
  value,
  label,
  size = 188,
  hideCopy = false,
  copyLabel = "复制链接",
  copyText = "复制",
  copiedText = "已复制",
  className = "",
}: FlatQrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderFailed, setRenderFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;
    let active = true;
    setRenderFailed(false);

    QRCode.toCanvas(
      canvas,
      value,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: "#0B0F17",
          light: "#FFFFFF",
        },
      },
      (err) => {
        if (active && err) {
          setRenderFailed(true);
        }
      }
    );

    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div className={`flex flex-col items-center gap-3.5 ${className}`}>
      <div className="relative flex items-center justify-center rounded-[22px] border border-surface-2 bg-white p-3.5">
        {renderFailed ? (
          <div
            style={{ width: size, height: size }}
            className="grid place-items-center text-center text-xs text-ink-3"
          >
            QR Error
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={size}
            height={size}
            aria-label={label || "QR Code"}
            className="block rounded-[10px]"
          />
        )}
      </div>
      {label && <p className="text-center text-xs text-ink-2">{label}</p>}
      {!hideCopy && (
        <FlatCopyPill
          value={value}
          label={copyLabel}
          copyText={copyText}
          copiedText={copiedText}
          className="w-full justify-between"
        />
      )}
    </div>
  );
}
