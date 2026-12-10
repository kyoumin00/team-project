export default function VenueModal({ venue, onClose }) {
  if (!venue) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content venue-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>

        <h2>{venue.name}</h2>
        <p className="venue-modal-city">{venue.city}</p>

        <div className="venue-modal-section">
          <h3>📍 주소</h3>
          <p>{venue.address}</p>
        </div>

        <div className="venue-modal-section">
          <h3>👥 수용 인원</h3>
          <p><strong>총 {venue.capacity.toLocaleString()}명</strong></p>
          <div className="venue-capacity-split">
            <span className="cap-chip cap-standing">
              스탠딩 {venue.capacityStanding > 0 ? `${venue.capacityStanding.toLocaleString()}명` : "없음"}
            </span>
            <span className="cap-chip cap-seated">
              좌석 {venue.capacitySeated > 0 ? `${venue.capacitySeated.toLocaleString()}명` : "없음"}
            </span>
          </div>
          {venue.seatingInfo && <p className="venue-detail">{venue.seatingInfo}</p>}
        </div>

        <div className="venue-modal-section">
          <h3>🚇 오시는 길 · 교통편</h3>
          {venue.transportation && (
            <div className="venue-transportation">
              {venue.transportation.subway && (
                <p><strong>지하철:</strong> {venue.transportation.subway}</p>
              )}
              {venue.transportation.bus && (
                <p><strong>버스:</strong> {venue.transportation.bus}</p>
              )}
              {venue.transportation.parking && (
                <p><strong>주차:</strong> {venue.transportation.parking}</p>
              )}
            </div>
          )}
          {venue.mapUrl && (
            <p className="venue-map-link">
              <a href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
                🗺️ 지도에서 약도 보기
              </a>
            </p>
          )}
        </div>

        {venue.seatViewUrl && (
          <div className="venue-modal-section">
            <h3>👀 좌석 시야 정보</h3>
            <p className="venue-detail">
              구역별 시야·좌석 후기를 모아볼 수 있어요.
            </p>
            <a href={venue.seatViewUrl} target="_blank" rel="noopener noreferrer">
              🔎 {venue.name} 시야 정리 보기
            </a>
          </div>
        )}

        <div className="venue-modal-section">
          <h3>🏪 주변 편의시설</h3>
          {venue.facilities && venue.facilities.length > 0 ? (
            <ul className="venue-facilities">
              {venue.facilities.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          ) : (
            <p>정보 없음</p>
          )}
        </div>

        {venue.website && (
          <div className="venue-modal-section">
            <h3>🌐 웹사이트</h3>
            <a href={venue.website} target="_blank" rel="noopener noreferrer">
              {venue.website}
            </a>
          </div>
        )}

        {venue.description && (
          <div className="venue-modal-section">
            <h3>ℹ️ 소개</h3>
            <p>{venue.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
