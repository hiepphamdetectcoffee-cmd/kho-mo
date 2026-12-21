import { getSettings, VALID } from "@/lib/admin/settings";
import { AdUnit } from "./AdUnit";

/** Vị trí quảng cáo trong danh sách, xa nút Tải. Chưa có mã thật thì placeholder ghi rõ. */
export async function AdSlot({ label }: { label: string }) {
  const { adsense, adsenseSlot } = await getSettings();
  if (!VALID.adsense.test(adsense) || !VALID.adsenseSlot.test(adsenseSlot))
    return <div className="ad-slot">{label}<br />(gắn mã AdSense qua biến môi trường ADSENSE_PUBLISHER_ID / ADSENSE_SIDEBAR_SLOT)</div>;
  return <div className="ad-slot"><AdUnit client={adsense} slot={adsenseSlot} /></div>;
}
