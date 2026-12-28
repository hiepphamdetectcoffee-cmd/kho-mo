"use client";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { compact } from "@/lib/format";
import { isDownloadLink } from "@/lib/downloads";

const KEY = "gf-star-prompt";
const COOLDOWN = 7 * 24 * 3600 * 1000; // after "Maybe later", wait a week

function suppressed(): boolean {
  try {
    const v = localStorage.getItem(KEY);
    if (!v) return false;
    if (v === "starred") return true;
    return Date.now() - Number(v) < COOLDOWN;
  } catch {
    return false;
  }
}
function remember(v: string) {
  try { localStorage.setItem(KEY, v); } catch { /* private mode: just show it again next time */ }
}

/** After a visitor downloads any app, ask them (at most once a week) to star Repo Xịn on GitHub. */
export function StarPrompt({ repo }: { repo: string }) {
  const [open, setOpen] = useState(false);
  const [app, setApp] = useState("");
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !isDownloadLink(a) || suppressed()) return;
      setApp(document.querySelector("h1")?.textContent?.trim() ?? "");
      clearTimeout(t);
      t = setTimeout(() => setOpen(true), 900); // let the download start first
    };
    document.addEventListener("click", onClick, true);
    return () => { document.removeEventListener("click", onClick, true); clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!open || stars !== null) return;
    fetch("/api/stars").then((r) => r.json()).then((d) => typeof d.stars === "number" && setStars(d.stars)).catch(() => {});
  }, [open, stars]);

  const later = useCallback(() => { remember(String(Date.now())); setOpen(false); }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && later();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, later]);

  if (!open) return null;
  return createPortal(
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && later()}>
      <div className="modal star-pop" role="dialog" aria-modal="true" aria-labelledby="star-pop-h">
        <button type="button" className="modal-x star-x" onClick={later} aria-label="Đóng"><Icon n="close" /></button>
        <div className="star-ic"><Icon n="star" filled size={40} /></div>
        <h2 id="star-pop-h">Bản tải của bạn đã bắt đầu</h2>
        <p>
          {app ? <>Chúc bạn dùng <b>{app}</b> vui vẻ! </> : "Chúc bạn dùng app vui vẻ! "}
          Repo Xịn miễn phí cho mọi người. Nếu trang hữu ích, một sao trên GitHub giúp nhiều người Việt biết tới kho hơn.
        </p>
        <a className="btn-dl" href={repo} target="_blank" rel="noreferrer" onClick={() => { remember("starred"); setOpen(false); }}>
          <Icon n="github" size={20} />Tặng sao trên GitHub{stars !== null && <span className="star-n"><Icon n="star" filled size={14} />{compact(stars)}</span>}
        </a>
        <button type="button" className="btn-2" onClick={later}>Để sau</button>
      </div>
    </div>,
    document.body,
  );
}
