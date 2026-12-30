"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Floating "Mời cà phê" button (bottom-right, every site page) opening a QR modal. */
export function CoffeeButton() {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    btnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="coffee-fab"
        aria-label="Mời cà phê"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="coffee-fab-ic" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <path d="M6 2v2M10 2v2M14 2v2" />
          </svg>
        </span>
        <span className="coffee-fab-t">Mời cà phê</span>
      </button>

      {open && (
        <div className="coffee-backdrop" onClick={close}>
          <div
            className="coffee-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="coffee-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              className="coffee-close"
              aria-label="Đóng"
              onClick={close}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <span className="coffee-pill">Repo Xịn</span>
            <h2 id="coffee-title">Mời một ly cà phê</h2>
            <p className="coffee-desc">
              3.808 app mã nguồn mở, cập nhật mỗi ngày. Thấy hữu ích, mời Sườn studio một ly nhé.
            </p>
            <div className="coffee-qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/qr-ca-phe.png" alt="Mã QR mời cà phê" width={720} height={720} />
            </div>
            <p className="coffee-scan">Quét bằng app ngân hàng bất kỳ</p>
          </div>
        </div>
      )}
    </>
  );
}
