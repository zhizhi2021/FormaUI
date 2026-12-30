import { FlatQrCode } from "../../components/forma";
import { useI18n } from "../i18n";

export interface QrCodeBoxProps {
  value: string;
  label?: string;
  size?: number;
  hideCopy?: boolean;
}

export function QrCodeBox({
  value,
  label,
  size = 188,
  hideCopy = false,
}: QrCodeBoxProps) {
  const { t } = useI18n();
  return (
    <FlatQrCode
      value={value}
      label={label}
      size={size}
      hideCopy={hideCopy}
      copyLabel={t("common.copyLink")}
      copyText={t("common.copy")}
      copiedText={t("common.copied")}
    />
  );
}
