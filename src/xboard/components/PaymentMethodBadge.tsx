import type { PaymentMethod } from "../types";

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  if (method.icon) {
    return (
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface p-1.5">
        <img
          src={method.icon}
          alt={method.name}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  const label = `${method.name} ${method.payment}`.toLowerCase();

  // Alipay
  if (label.includes("alipay") || label.includes("支付宝")) {
    return (
      <span
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#1677FF]/12 text-[#1677FF]"
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="4.5" />
          <path d="M8 9h8M12 7v5.5M8.5 12.5h7c-.8 2.4-2.8 4-5.8 4.2-1.2.1-2.1-.6-2.1-1.6 0-1.1 1-1.9 2.5-1.8 2.2.2 4.6 1.5 7 3" />
        </svg>
      </span>
    );
  }

  // WeChat Pay
  if (label.includes("wechat") || label.includes("wx") || label.includes("微信")) {
    return (
      <span
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#07C160]/12 text-[#07C160]"
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.5 15.5c-3.5 0-6.5-2.2-6.5-5s3-5 6.5-5 6.5 2.2 6.5 5c0 .7-.2 1.4-.5 2" />
          <path d="M6.2 14.8 5 17.5l2.8-1.1" />
          <path d="M15.5 19c-2.8 0-5-1.7-5-3.8s2.2-3.8 5-3.8 5 1.7 5 3.8c0 1.2-.7 2.2-1.8 2.9l.8 1.9-2.2-.9c-.6.1-1.2-.1-1.8-.1z" />
        </svg>
      </span>
    );
  }

  // USDT / Crypto
  if (
    label.includes("usdt") ||
    label.includes("trc") ||
    label.includes("erc") ||
    label.includes("crypto") ||
    label.includes("btc")
  ) {
    return (
      <span
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#26A17B]/12 text-[#26A17B]"
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2.8 20 7.4 20 16.6 12 21.2 4 16.6 4 7.4" />
          <path d="M8.5 8.5h7M12 8.5v7.5" />
          <ellipse cx="12" cy="12" rx="4.5" ry="1.4" />
        </svg>
      </span>
    );
  }

  // Stripe / Bank Card / PayPal / Generic
  return (
    <span
      className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent"
      aria-hidden="true"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="5" width="19" height="14" rx="3" />
        <path d="M2.5 10h19M7 15h4" />
      </svg>
    </span>
  );
}
