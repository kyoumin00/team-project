// 월별 캘린더. 이전/다음 달 이동(조작), 날짜별 콘서트 표시, 날짜 클릭.
import React from "react";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function pad(n) {
  return String(n).padStart(2, "0");
}

// year, month(0-based) 기준으로 달력에 표시할 날짜 그리드 생성
function buildGrid(year, month) {
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay(); // 0=일
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  // 앞쪽 빈 칸
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  // 날짜 칸
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // 6행(42칸) 맞추기
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function Calendar({
  year,
  month, // 0-based
  concerts, // 이번 달 콘서트 목록
  selectedDate, // "YYYY-MM-DD" | null
  onPrev,
  onNext,
  onToday,
  onSelectDate,
}) {
  const cells = buildGrid(year, month);
  const todayStr = toDateStr(new Date());

  // 날짜별 콘서트 개수 매핑
  const countByDate = {};
  for (const c of concerts) {
    countByDate[c.date] = (countByDate[c.date] || 0) + 1;
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button className="nav-btn" onClick={onPrev} aria-label="이전 달">
          ‹
        </button>
        <div className="calendar-title">
          {year}년 {month + 1}월
        </div>
        <div className="calendar-header-right">
          <button className="today-btn" onClick={onToday}>
            오늘
          </button>
          <button className="nav-btn" onClick={onNext} aria-label="다음 달">
            ›
          </button>
        </div>
      </div>

      <div className="calendar-grid weekdays">
        {WEEKDAYS.map((w, i) => (
          <div
            key={w}
            className={`weekday ${i === 0 ? "sun" : ""} ${i === 6 ? "sat" : ""}`}
          >
            {w}
          </div>
        ))}
      </div>

      <div className="calendar-grid days">
        {cells.map((d, idx) => {
          if (d === null) return <div key={idx} className="day empty" />;
          const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
          const count = countByDate[dateStr] || 0;
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          return (
            <button
              key={idx}
              className={`day ${count ? "has-event" : ""} ${
                isToday ? "today" : ""
              } ${isSelected ? "selected" : ""}`}
              onClick={() => onSelectDate(dateStr)}
            >
              <span className="day-num">{d}</span>
              {count > 0 && <span className="event-dot">{count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function toDateStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}
