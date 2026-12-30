import { getSettings, VALID } from "@/lib/admin/settings";
import { AdUnit } from "./AdUnit";

/** Quảng cáo trong danh sách, xa nút Tải. Chưa có mã AdSense (ADSENSE_PUBLISHER_ID / ADSENSE_SIDEBAR_SLOT) thì không hiện gì. */
export async function AdSlot() {
  const { adsense, adsenseSlot } = await getSettings();
  if (!VALID.adsense.test(adsense) || !VALID.adsenseSlot.test(adsenseSlot)) return null;
  return <div className="ad-slot"><AdUnit client={adsense} slot={adsenseSlot} /></div>;
}
