// 콘서트 상세 모달. 콘서트 클릭 시 세부 정보 표시.
import React, { useEffect } from "react";

export default function ConcertModal({ concert, loading, onClose }) {
  // ESC로 닫기
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="닫기">
          ×
        </button>

        {loading || !concert ? (
          <div className="modal-loading">불러오는 중…</div>
        ) : (
          <>
            <div className="modal-poster">
              {concert.posterUrl ? (
                <img src={concert.posterUrl} alt={concert.title} />
              ) : (
                <div className="poster-placeholder">🎵</div>
              )}
            </div>

            <h2 className="modal-title">{concert.title}</h2>
            <p className="modal-artist">{concert.artist}</p>

            <dl className="modal-details">
              <div>
                <dt>날짜</dt>
                <dd>
                  {concert.date}
                  {concert.time ? ` ${concert.time}` : ""}
                </dd>
              </div>
              <div>
                <dt>장소</dt>
                <dd>
                  {concert.venue}
                  {concert.city ? ` (${concert.city})` : ""}
                </dd>
              </div>
              {concert.price && (
                <div>
                  <dt>가격</dt>
                  <dd>{concert.price}</dd>
                </div>
              )}
            </dl>

            {concert.description && (
              <p className="modal-desc">{concert.description}</p>
            )}

            {concert.ticketUrl && (
              <a
                className="ticket-btn"
                href={concert.ticketUrl}
                target="_blank"
                rel="noreferrer"
              >
                티켓 예매하러 가기
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
