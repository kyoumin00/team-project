import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Calendar from "./components/Calendar.jsx";
import ConcertCard from "./components/ConcertCard.jsx";
import ConcertModal from "./components/ConcertModal.jsx";
import VenueCard from "./components/VenueCard.jsx";
import VenueModal from "./components/VenueModal.jsx";
import { fetchConcertsByMonth, fetchConcertById, fetchVenues, fetchVenueById, searchConcerts, isMockMode } from "./api.js";

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-based
  const [activeTab, setActiveTab] = useState("concerts"); // "concerts" or "venues"

  const [concerts, setConcerts] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedDate, setSelectedDate] = useState(null); // "YYYY-MM-DD"
  const [listExpanded, setListExpanded] = useState(false); // 목록 펼치기
  const PREVIEW_COUNT = 3; // 접힌 상태에서 보여줄 개수

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [modalConcert, setModalConcert] = useState(null);
  const [modalVenue, setModalVenue] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);

  const listRef = useRef(null);
  const gameRef = useRef(null);

  const toggleGame = useCallback(() => {
    setGameOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          gameRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      return next;
    });
  }, []);

  const monthStr = `${year}-${pad(month + 1)}`;

  // 월이 바뀔 때마다 해당 월 콘서트 로드
  useEffect(() => {
    if (activeTab !== "concerts") return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchConcertsByMonth(monthStr)
      .then((items) => {
        if (!cancelled) setConcerts(items);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "불러오기 실패");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [monthStr, activeTab]);

  // 공연장 탭일 때 목록 로드
  useEffect(() => {
    if (activeTab !== "venues") return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchVenues()
      .then((items) => {
        if (!cancelled) setVenues(items);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "불러오기 실패");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // 월 이동 시 선택 날짜 초기화 + 목록 접기
  const goPrev = useCallback(() => {
    setSelectedDate(null);
    setListExpanded(false);
    setMonth((m) => {
      if (m === 0) {
        setYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }, []);

  const goNext = useCallback(() => {
    setSelectedDate(null);
    setListExpanded(false);
    setMonth((m) => {
      if (m === 11) {
        setYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }, []);

  const goToday = useCallback(() => {
    const t = new Date();
    setYear(t.getFullYear());
    setMonth(t.getMonth());
    setSelectedDate(null);
    setListExpanded(false);
  }, []);

  // 캘린더 날짜 클릭 → 해당 날짜로 필터 + 목록으로 스크롤
  const onSelectDate = useCallback((dateStr) => {
    setSelectedDate((prev) => (prev === dateStr ? null : dateStr));
    setListExpanded(true); // 날짜 선택 시 전체 펼침
    requestAnimationFrame(() => {
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  // 콘서트 클릭 → 상세 모달
  const openConcert = useCallback(async (concert) => {
    setModalConcert(concert); // 우선 목록 데이터로 즉시 표시
    setModalLoading(true);
    try {
      const full = await fetchConcertById(concert.id);
      setModalConcert(full);
    } catch {
      // 상세 조회 실패 시 목록 데이터 유지
    } finally {
      setModalLoading(false);
    }
  }, []);

  // 공연장 클릭 → 상세 모달
  const openVenue = useCallback(async (venue) => {
    setModalVenue(venue);
    setModalLoading(true);
    try {
      const full = await fetchVenueById(venue.id);
      setModalVenue(full);
    } catch {
      // 상세 조회 실패 시 목록 데이터 유지
    } finally {
      setModalLoading(false);
    }
  }, []);

  const closeModal = useCallback(() => {
    setModalConcert(null);
    setModalVenue(null);
    setModalLoading(false);
  }, []);

  // 검색
  const handleSearch = useCallback(async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    setError(null);
    try {
      const results = await searchConcerts(q);
      setSearchResults(results);
    } catch (err) {
      setError(err.message || "검색 실패");
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setSearchResults([]);
  }, []);

  // 선택 날짜에 따라 목록 필터
  const visibleConcerts = useMemo(() => {
    if (searchQuery.trim()) return searchResults; // 검색 중일 때는 검색 결과 표시
    if (!selectedDate) return concerts;
    return concerts.filter((c) => c.date === selectedDate);
  }, [concerts, selectedDate, searchQuery, searchResults]);

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <h1 className="brand">🎫 콘캘</h1>
          <p className="tagline">국내 콘서트와 행사 일정을 한눈에</p>
          <p className="hero-sub">
            캘린더에서 날짜를 고르고, 콘서트를 눌러 상세 정보를 확인하세요.
          </p>
          <button
            className="scroll-cue"
            onClick={() =>
              listRef.current?.scrollIntoView({ behavior: "smooth" })
            }
          >
            이번 달 콘서트 보기 ↓
          </button>
        </div>
      </header>

      {isMockMode && (
        <div className="mock-banner">
          데모 모드 · 샘플 데이터 표시 중 (AWS API 연결 시 실제 데이터로 전환)
        </div>
      )}

      <main className="content">
        <section className="tabs-section">
          <div className="tabs">
            <button
              className={`tab ${activeTab === "concerts" ? "active" : ""}`}
              onClick={() => setActiveTab("concerts")}
            >
              🎵 콘서트 일정
            </button>
            <button
              className={`tab ${activeTab === "venues" ? "active" : ""}`}
              onClick={() => setActiveTab("venues")}
            >
              🏟️ 공연장 정보
            </button>
          </div>
        </section>

        {activeTab === "concerts" && (
          <>
            {/* 검색창 */}
            <form className="search-form" onSubmit={handleSearch}>
              <div className="search-box">
                <input
                  type="search"
                  className="search-input"
                  placeholder="아티스트, 공연명, 공연장 검색…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button type="button" className="search-clear" onClick={clearSearch} aria-label="검색 초기화">✕</button>
                )}
                <button type="submit" className="search-btn">🔍</button>
              </div>
            </form>

            {/* 검색 결과 */}
            {searchQuery.trim() ? (
              <section className="list-section" ref={listRef}>
                <div className="list-header">
                  <h2>
                    {searching
                      ? "검색 중…"
                      : `"${searchQuery.trim()}" 검색 결과 (${searchResults.length}건)`}
                  </h2>
                  <button className="clear-filter" onClick={clearSearch}>검색 취소</button>
                </div>
                {searching && <div className="status">검색 중…</div>}
                {!searching && searchResults.length === 0 && (
                  <div className="status empty">검색 결과가 없어요.</div>
                )}
                <div className="concert-list">
                  {searchResults.map((c) => (
                    <ConcertCard key={c.id} concert={c} onClick={openConcert} />
                  ))}
                </div>
              </section>
            ) : (
              <>
                <section className="calendar-section">
                  <Calendar
                    year={year}
                    month={month}
                    concerts={concerts}
                    selectedDate={selectedDate}
                    onPrev={goPrev}
                    onNext={goNext}
                    onToday={goToday}
                    onSelectDate={onSelectDate}
                  />
                </section>

                <section className="list-section" ref={listRef}>
                  <div className="list-header">
                    <h2>
                      {selectedDate
                        ? `${selectedDate} 콘서트`
                        : `${year}년 ${month + 1}월 콘서트`}
                    </h2>
                    {selectedDate && (
                      <button
                        className="clear-filter"
                        onClick={() => setSelectedDate(null)}
                      >
                        전체 보기
                      </button>
                    )}
                  </div>

                  {loading && <div className="status">불러오는 중…</div>}
                  {error && <div className="status error">오류: {error}</div>}

                  {!loading && !error && visibleConcerts.length === 0 && (
                    <div className="status empty">
                      {selectedDate
                        ? "이 날에는 등록된 콘서트가 없어요."
                        : "이번 달에는 등록된 콘서트가 없어요. 다른 달을 확인해 보세요."}
                    </div>
                  )}

                  <div className="concert-list">
                    {(listExpanded ? visibleConcerts : visibleConcerts.slice(0, PREVIEW_COUNT)).map((c) => (
                      <ConcertCard key={c.id} concert={c} onClick={openConcert} />
                    ))}
                  </div>

                  {!loading && !error && visibleConcerts.length > PREVIEW_COUNT && (
                    <div className="expand-wrapper">
                      <button
                        className="expand-btn"
                        onClick={() => setListExpanded(!listExpanded)}
                      >
                        {listExpanded ? "접기 ↑" : `펼쳐보기 (${visibleConcerts.length - PREVIEW_COUNT}개 더 보기) ↓`}
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}

        {activeTab === "venues" && (
          <section className="list-section" ref={listRef}>
            <div className="list-header">
              <h2>공연장 정보</h2>
            </div>

            {loading && <div className="status">불러오는 중…</div>}
            {error && <div className="status error">오류: {error}</div>}

            {!loading && !error && venues.length === 0 && (
              <div className="status empty">등록된 공연장이 없어요.</div>
            )}

            <div className="venue-list">
              {venues.map((v) => (
                <VenueCard key={v.id} venue={v} onClick={openVenue} />
              ))}
            </div>
          </section>
        )}

        <section className="game-section" ref={gameRef}>
          <div className="list-header">
            <h2>🎫 티켓팅 연습 게임</h2>
            <button
              className="clear-filter"
              onClick={toggleGame}
              aria-expanded={gameOpen}
            >
              {gameOpen ? "게임 닫기" : "게임 열기"}
            </button>
          </div>
          <p className="status">
            랜덤 배정 좌석을 2~4초 안에 클릭! 늦으면 "이미 선택된 좌석"이 돼요.
          </p>
          {gameOpen && (
            <div className="game-frame-wrap">
              <iframe
                className="game-frame"
                src="grape-game.html"
                title="티켓팅 연습 게임"
                loading="lazy"
              />
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>콘캘 · 콘서트 캘린더 — AWS (S3 · CloudFront · Lambda · DynamoDB)</p>
      </footer>

      {modalConcert && (
        <ConcertModal
          concert={modalConcert}
          loading={modalLoading}
          onClose={closeModal}
        />
      )}

      {modalVenue && (
        <VenueModal venue={modalVenue} onClose={closeModal} />
      )}
    </div>
  );
}
