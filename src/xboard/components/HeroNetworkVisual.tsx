import { useMemo } from "react";
import { SculptedWorldDotMap, type WorldDotMapHub } from "../../components/forma";
import { useI18n, type I18nKey } from "../i18n";

interface XboardHubSpec {
  id: string;
  cityKey: I18nKey;
  latency: string;
  lon: number;
  lat: number;
  labelAlign?: "left" | "right";
  labelDy?: number;
  showLabel?: boolean;
  primary?: boolean;
}

const HUB_SPECS: XboardHubSpec[] = [
  { id: "sjc", cityKey: "hub.sjc", latency: "118ms", lon: -122.1, lat: 37.4, labelAlign: "left", labelDy: -12, showLabel: true, primary: true },
  { id: "nyc", cityKey: "hub.nyc", latency: "145ms", lon: -74.0, lat: 40.7, showLabel: false },
  { id: "lon", cityKey: "hub.lon", latency: "136ms", lon: -0.1, lat: 51.5, showLabel: false },
  { id: "fra", cityKey: "hub.fra", latency: "142ms", lon: 8.7, lat: 50.1, showLabel: false },
  { id: "sin", cityKey: "hub.sin", latency: "32ms", lon: 103.8, lat: 1.3, labelAlign: "left", labelDy: 10, showLabel: true },
  { id: "hkg", cityKey: "hub.hkg", latency: "18ms", lon: 114.2, lat: 22.3, labelAlign: "left", labelDy: -14, showLabel: true, primary: true },
  { id: "tyo", cityKey: "hub.tyo", latency: "28ms", lon: 139.7, lat: 35.7, labelAlign: "right", labelDy: -14, showLabel: true, primary: true },
];

export function HeroNetworkVisual({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const hubs = useMemo<WorldDotMapHub[]>(
    () =>
      HUB_SPECS.map((h) => ({
        id: h.id,
        label: t(h.cityKey),
        metric: h.latency,
        lon: h.lon,
        lat: h.lat,
        labelAlign: h.labelAlign,
        labelDy: h.labelDy,
        showLabel: h.showLabel,
        primary: h.primary,
      })),
    [t]
  );

  return <SculptedWorldDotMap hubs={hubs} className={className} />;
}
