// 백엔드 API 클라이언트.
// VITE_API_BASE_URL 이 설정되어 있으면 실제 AWS API Gateway를 호출하고,
// 없으면 로컬 목 데이터(sampleConcerts, sampleVenues)로 동작한다 → 배포 전에도 화면 확인 가능.
import { sampleConcerts, sampleVenues } from "./sampleData.js";

const BASE = import.meta.env.VITE_API_BASE_URL;

// 운영 DB가 갱신되기 전에도 확인된 공연장 정보를 일관되게 표시한다.
const correctedVenue = sampleVenues.find((venue) => venue.id === "myeonghwa-livehall");
function applyVenueCorrection(venue) {
  if (!venue || (venue.id !== "myeonghwa-livehall" && venue.name !== "명화라이브홀")) return venue;
  const { id, ...details } = correctedVenue;
  return { ...venue, ...details };
}

// "YYYY-MM-DD" -> "YYYY-MM"
function monthOf(dateStr) {
  return String(dateStr).slice(0, 7);
}

/** 특정 월(YYYY-MM)의 콘서트 목록 */
export async function fetchConcertsByMonth(month) {
  if (!BASE) {
    // 목 모드
    await delay(150);
    return sampleConcerts
      .filter((c) => monthOf(c.date) === month)
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  const res = await fetch(`${BASE}/concerts?month=${encodeURIComponent(month)}`);
  if (!res.ok) throw new Error(`목록 조회 실패 (${res.status})`);
  const data = await res.json();
  return (data.items ?? []).sort((a, b) => a.date.localeCompare(b.date));
}

/** 콘서트 상세 */
export async function fetchConcertById(id) {
  if (!BASE) {
    await delay(100);
    const item = sampleConcerts.find((c) => c.id === id);
    if (!item) throw new Error("콘서트를 찾을 수 없습니다.");
    return item;
  }
  const res = await fetch(`${BASE}/concerts/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`상세 조회 실패 (${res.status})`);
  const data = await res.json();
  return data.item;
}

export const isMockMode = !BASE;

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** 검색용 전체 콘서트 (모든 월) */
export async function searchConcerts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  if (!BASE) {
    await delay(100);
    return sampleConcerts.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.artist.toLowerCase().includes(q) ||
        c.venue.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.date.includes(q)
    ).sort((a, b) => a.date.localeCompare(b.date));
  }

  // AWS: 현재 기준 지난달부터 4개월 후까지 조회
  const months = [];
  const now = new Date();
  for (let offset = -1; offset <= 4; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  const all = await Promise.all(
    months.map((m) =>
      fetchConcertsByMonth(m)
    )
  );

  const flat = all.flat();
  // 중복 제거
  const seen = new Set();
  const unique = flat.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });

  return unique.filter(
    (c) =>
      (c.title ?? "").toLowerCase().includes(q) ||
      (c.artist ?? "").toLowerCase().includes(q) ||
      (c.venue ?? "").toLowerCase().includes(q) ||
      (c.city ?? "").toLowerCase().includes(q) ||
      (c.date ?? "").includes(q)
  ).sort((a, b) => a.date.localeCompare(b.date));
}

/** 공연장 목록 */
export async function fetchVenues() {
  if (!BASE) {
    await delay(150);
    return sampleVenues.sort((a, b) => a.name.localeCompare(b.name));
  }
  const res = await fetch(`${BASE}/venues`);
  if (!res.ok) throw new Error(`공연장 목록 조회 실패 (${res.status})`);
  const venues = await res.json();
  return venues.map(applyVenueCorrection);
}

/** 공연장 상세 */
export async function fetchVenueById(id) {
  if (!BASE) {
    await delay(100);
    const item = sampleVenues.find((v) => v.id === id);
    if (!item) throw new Error("공연장을 찾을 수 없습니다.");
    return item;
  }
  const res = await fetch(`${BASE}/venues/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`공연장 상세 조회 실패 (${res.status})`);
  return applyVenueCorrection(await res.json());
}
