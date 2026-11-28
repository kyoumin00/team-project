// 콘서트 목록의 개별 카드. 클릭 시 상세 모달 오픈.
import React from "react";

export default function ConcertCard({ concert, onClick }) {
  const day = concert.date.slice(8, 10);
  const month = concert.date.slice(5, 7);

  return (
    <button className="concert-card" onClick={() => onClick(concert)}>
      <div className="concert-date-badge">
        <span className="badge-month">{month}월</span>
        <span className="badge-day">{day}</span>
      </div>
      <div className="concert-card-body">
        <h3 className="concert-title">{concert.title}</h3>
        <p className="concert-artist">{concert.artist}</p>
        <p className="concert-meta">
          {concert.venue}
          {concert.city ? ` · ${concert.city}` : ""}
          {concert.time ? ` · ${concert.time}` : ""}
        </p>
      </div>
      <span className="concert-card-arrow">›</span>
    </button>
  );
}
