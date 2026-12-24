import { useState } from "react";
import {
  FormaGrid,
  FormaSection,
  SculptedCheckInStreak,
  SculptedCouponCard,
  SculptedGiftPackCard,
  SculptedPromoBanner,
  SculptedReferralCard,
  SegmentedControl,
  type FlatAvatarItem,
  type GiftMilestoneItem,
  type PromoBannerVariant,
} from "./components/forma";

export interface RewardsShowcaseProps {
  onNotify?: (title: string, description?: string) => void;
}

const INVITEES: FlatAvatarItem[] = [
  { id: "i1", name: "林晓", initials: "林", tone: "accent", status: "online" },
  { id: "i2", name: "周琪", initials: "周", tone: "ok", status: "online" },
  { id: "i3", name: "陈远", initials: "陈", tone: "ink", status: "busy" },
  { id: "i4", name: "沈瑜", initials: "沈", tone: "warn", status: "online" },
  { id: "i5", name: "方舟", initials: "方", tone: "accent", status: "offline" },
];

const GIFT_MILESTONES: GiftMilestoneItem[] = [
  {
    id: "m1",
    points: 100,
    title: "新手启程礼盒",
    perks: ["¥20 算力代金券", "7 天极速通道"],
  },
  {
    id: "m2",
    points: 300,
    title: "进阶创作者礼包",
    perks: ["¥80 算力代金券", "专属冰川徽章", "优先工单支持"],
  },
  {
    id: "m3",
    points: 600,
    title: "团队协作礼盒",
    perks: ["¥200 团队抵扣券", "免费 5 席位体验", "API 并发翻倍"],
  },
  {
    id: "m4",
    points: 1000,
    title: "旗舰尊享盲盒",
    perks: ["¥500 算力礼金", "限量周边实物礼盒", "1v1 架构师咨询"],
  },
];

export function RewardsShowcase({ onNotify }: RewardsShowcaseProps) {
  const [points, setPoints] = useState(420);
  const [bannerVariant, setBannerVariant] =
    useState<PromoBannerVariant>("promo");

  return (
    <div id="rewards-showcase" className="forma-panel-in space-y-6">
      <FormaSection
        eyebrow="Rewards, Gifts & Growth Promotion"
        title="奖励、礼品与推广组件套件"
        description="采用专属高醒目纯扁平营销语义色（珊瑚红 / 鎏金琥珀 / 电光紫 / 青柠翡翠），与冷调后台清晰区隔，同时 100% 遵循零阴影、零渐变与深浅双模式自适应。"
        action={
          <SegmentedControl<PromoBannerVariant>
            ariaLabel="切换活动横幅主色"
            size="sm"
            value={bannerVariant}
            onChange={setBannerVariant}
            options={[
              { value: "promo", label: "珊瑚红" },
              { value: "gold", label: "鎏金" },
              { value: "violet", label: "电光紫" },
              { value: "mint", label: "翡翠" },
              { value: "accent", label: "冰川蓝" },
            ]}
          />
        }
      >
        {/* 1. Promotional Campaign Banner with Live Countdown */}
        <SculptedPromoBanner
          variant={bannerVariant}
          badge="冬季算力节 · 限时特惠"
          title="年度订阅立享 8 折，额外加赠 500 算力卡时礼盒"
          description="活动期间升级团队版或企业版即自动解锁专属礼盒，支持与打孔优惠券叠加使用。"
          perks={["年付 8 折", "加赠 500 卡时", "可叠加礼券"]}
          countdownSeconds={124580}
          ctaLabel="立即锁定优惠"
          onAction={() =>
            onNotify?.("已为您锁定冬季特惠名额", "结账时将自动抵扣 8 折与礼盒额度")
          }
        />

        {/* 2. Sculpted Perforated Coupons */}
        <FormaGrid cols={2} gap="md">
          <SculptedCouponCard
            badge="NEW USER"
            title="新客首单无门槛算力券"
            subtitle="适用于 GPU 按量推理与团队订阅首月抵扣"
            value="50"
            unit="¥"
            threshold="满 ¥100 可用"
            code="FORMA50"
            expiresAt="2027-01-31"
            tone="promo"
            onClaim={(code) =>
              onNotify?.("优惠券领取成功", `券码 ${code} 已存入您的卡包`)
            }
            onCopy={(code) =>
              onNotify?.("券码已复制", `下单输入 ${code} 即可自动抵扣`)
            }
          />
          <SculptedCouponCard
            badge="VIP GIFT"
            title="老带新专属 8.5 折鎏金礼券"
            subtitle="邀请 1 位好友激活后自动解锁，可转赠团队成员"
            value="8.5"
            unit=""
            threshold="全场通用折扣"
            code="GIFT85"
            expiresAt="2027-02-15"
            tone="gold"
            defaultClaimed
            onCopy={(code) =>
              onNotify?.("礼品券码已复制", `券码 ${code} 已复制到剪贴板`)
            }
          />
        </FormaGrid>

        {/* 3. 7-Day Check-In Streak */}
        <SculptedCheckInStreak
          tone="gold"
          defaultCompletedDays={4}
          onCheckIn={(day, reward) => {
            setPoints((p) => p + 30);
            onNotify?.(`第 ${day} 天签到成功`, `已发放 ${reward} 积分至成长账户`);
          }}
        />

        {/* 4. Milestone Gift Pack */}
        <SculptedGiftPackCard
          tone="violet"
          currentPoints={points}
          milestones={GIFT_MILESTONES}
          defaultClaimedIds={["m1"]}
          onClaim={(m) =>
            onNotify?.(`已开启「${m.title}」`, m.perks.join(" · "))
          }
        />

        {/* 5. Referral Growth Dual-Chamber Card */}
        <SculptedReferralCard
          tone="mint"
          inviteCode="FORMA-8842"
          inviteUrl="https://forma.cloud/invite/FORMA-8842"
          invitedCount={5}
          earnedReward="¥ 250"
          pendingReward="¥ 100"
          recentInvitees={INVITEES}
          onCopyCode={(code) =>
            onNotify?.("专属邀请码已复制", `邀请码：${code}`)
          }
          onCopyLink={(url) =>
            onNotify?.("专属推广链接已复制", url)
          }
          onShare={() =>
            onNotify?.("推广海报已生成", "已包含您的专属二维码与 ¥50 礼金标识")
          }
        />
      </FormaSection>
    </div>
  );
}
