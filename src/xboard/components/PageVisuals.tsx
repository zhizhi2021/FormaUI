import {
  SculptedActivityBubble,
  SculptedCornerMotif,
  SculptedIdentityShield,
  SculptedRadarBeacon,
  SculptedScanReceipt,
  SculptedVoucherPass,
  type CornerMotifVariant,
} from "../../components/forma";

const PLAN_VARIANTS: CornerMotifVariant[] = ["arcs", "dot-orbit", "lattice"];

export function PlanCardBackdrop({
  tierIndex,
  featured = false,
}: {
  tierIndex: number;
  featured?: boolean;
}) {
  return (
    <SculptedCornerMotif
      variant={PLAN_VARIANTS[tierIndex % PLAN_VARIANTS.length]}
      featured={featured}
    />
  );
}

export function GiftVoucherArtwork({ active = false }: { active?: boolean }) {
  return <SculptedVoucherPass active={active} />;
}

export function NodeSignalGlyph({ online }: { online: boolean }) {
  return <SculptedRadarBeacon online={online} />;
}

export function ProfileIdentityGlyph() {
  return <SculptedIdentityShield />;
}

export function OrderCheckoutGlyph() {
  return <SculptedScanReceipt />;
}

export function TicketBeaconGlyph({ open = true }: { open?: boolean }) {
  return <SculptedActivityBubble active={open} />;
}

/**
 * Kinetic architectural category medallion for KnowledgePage
 */
export function KnowledgeCategoryGlyph({ index }: { index: number }) {
  const kind = index % 3;
  return (
    <span
      aria-hidden="true"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] bg-accent/10 text-accent"
    >
      {kind === 0 && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" opacity="0.45" />
          <polygon
            points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
            className="forma-svg-compass fill-accent/20"
          />
        </svg>
      )}
      {kind === 1 && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="12" rx="3" className="fill-accent/10" />
          <path d="M8 20h8M12 16v4" />
          <path
            d="M7.5 10h2l1.5-2.5L13 12.5l1.5-2.5h2"
            className="forma-svg-stream"
            strokeDasharray="16 8"
          />
        </svg>
      )}
      {kind === 2 && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z" className="fill-accent/12" />
          <path d="m9.5 12 1.8 1.8 3.5-3.8" className="forma-svg-twinkle" />
        </svg>
      )}
    </span>
  );
}
