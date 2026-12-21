// 공연장 목록의 개별 카드. 클릭 시 상세 모달 오픈.
// 수용 인원은 스탠딩/좌석 기준을 함께 표시한다.
function capacityBreakdown(venue) {
  const parts = [];
  if (venue.capacityStanding > 0) parts.push(`스탠딩 ${venue.capacityStanding.toLocaleString()}명`);
  if (venue.capacitySeated > 0) parts.push(`좌석 ${venue.capacitySeated.toLocaleString()}명`);
  return parts.join(" · ");
}

export default function VenueCard({ venue, onClick }) {
  const breakdown = capacityBreakdown(venue);

  return (
    <div className="venue-card" onClick={() => onClick(venue)}>
      <div className="venue-card-header">
        <h3>{venue.name}</h3>
        <span className="venue-city">{venue.city}</span>
      </div>
      <div className="venue-card-body">
        <p className="venue-capacity">
          수용 인원: {venue.capacityNote || (Number.isFinite(venue.capacity) ? `${venue.capacity.toLocaleString()}명` : "확인 필요")}
          {breakdown && <span className="venue-capacity-sub"> ({breakdown})</span>}
        </p>
        <p className="venue-address">{venue.address}</p>
        {venue.description && (
          <p className="venue-description">{venue.description}</p>
        )}
      </div>
    </div>
  );
}
