"use client";
import { useEffect, useState } from "react";

/** Hộp đồng ý cookie: chỉ hiện lần đầu, lựa chọn lưu localStorage. */
export function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem("khomo-cookie")) setShow(true); } catch {}
  }, []);
  if (!show) return null;
  const pick = (v: string) => {
    try { localStorage.setItem("khomo-cookie", v); } catch {}
    setShow(false);
  };
  return (
    <div className="cookie-bar" role="dialog" aria-label="Đồng ý cookie">
      <b>Repo Xịn dùng cookie</b> để ghi nhớ giao diện và, khi có quảng cáo, để Google AdSense hiển thị quảng cáo phù hợp. Xem <a href="/privacy" style={{ textDecoration: "underline" }}>chính sách riêng tư</a>.
      <div className="row">
        <button className="ok" onClick={() => pick("yes")}>Đồng ý</button>
        <button className="no" onClick={() => pick("no")}>Chỉ cookie cần thiết</button>
      </div>
    </div>
  );
}
