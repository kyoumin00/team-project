export default function VenueCard({ venue, onClick }) {
  return (
    <div className="venue-card" onClick={() => onClick(venue)}>
      <div className="venue-card-header">
        <h3>{venue.name}</h3>
        <span className="venue-city">{venue.city}</span>
      </div>
      <div className="venue-card-body">
        <p className="venue-capacity">수용 인원: {venue.capacity.toLocaleString()}명</p>
        <p className="venue-address">{venue.address}</p>
        {venue.description && (
          <p className="venue-description">{venue.description}</p>
        )}
      </div>
    </div>
  );
}
