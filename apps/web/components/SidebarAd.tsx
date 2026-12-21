import { getSettings, VALID } from "@/lib/admin/settings";
import { AdUnit } from "./AdUnit";

/** Quảng cáo sidebar trang app, xa nút Tải. Chưa có mã AdSense thật thì hiện placeholder ghi rõ. */
export async function SidebarAd() {
  const { adsense, adsenseSlot } = await getSettings();
  if (!VALID.adsense.test(adsense) || !VALID.adsenseSlot.test(adsenseSlot))
    return <div className="ad-slot">Vị trí quảng cáo<br />(gắn mã AdSense qua biến môi trường ADSENSE_PUBLISHER_ID / ADSENSE_SIDEBAR_SLOT)</div>;
  return <div className="o5"><AdUnit client={adsense} slot={adsenseSlot} /></div>;
}
