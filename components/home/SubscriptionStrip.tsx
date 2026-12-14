import { getSubscriptions } from "@/lib/subscription";
import SubscriptionStripBar, { type StripItem } from "@/components/home/SubscriptionStripBar";

const md = (d: string) => {
  const [, m, day] = d.split("-");
  return m && day ? `${+m}/${+day}` : d;
};

// 메인 상단 한 줄 알림: 지금 청약 중이거나 곧 접수가 시작되는 부산 분양 공고 (없으면 표시 안 함)
export default async function SubscriptionStrip() {
  const { items } = await getSubscriptions();
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // KST
  const open = items
    .filter((i) => i.RCEPT_BGNDE && (i.RCEPT_ENDDE || i.RCEPT_BGNDE) >= today)
    .sort((a, b) => a.RCEPT_BGNDE.localeCompare(b.RCEPT_BGNDE));
  if (!open.length) return null;

  const list: StripItem[] = open.map((i) => ({
    name: i.HOUSE_NM,
    active: i.RCEPT_BGNDE <= today,
    munorwi: i.kind === "munorwi",
    period: i.RCEPT_BGNDE === i.RCEPT_ENDDE || !i.RCEPT_ENDDE ? md(i.RCEPT_BGNDE) : `${md(i.RCEPT_BGNDE)}~${md(i.RCEPT_ENDDE)}`,
  }));
  return <SubscriptionStripBar items={list} />;
}
