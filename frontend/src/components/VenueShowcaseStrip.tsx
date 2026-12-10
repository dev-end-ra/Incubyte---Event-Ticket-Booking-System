export function VenueShowcaseStrip() {
  const venues = [
    {
      title: 'Civic Glass Pavilion',
      subtitle: 'Concerts & Global Summits',
      image: '/assets/hero-pavilion.jpg',
    },
    {
      title: 'Hillside Open Amphitheatre',
      subtitle: 'Festivals, Sports & Premieres',
      image: '/assets/amphitheatre-pavilion.jpg',
    },
  ];

  return (
    <section className="pt-4 space-y-4">
      <div className="flex items-baseline justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Featured Venues</h2>
          <p className="text-xs text-stone-500">
            Architectural spaces hosting upcoming StagePass events
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {venues.map((venue) => (
          <div
            key={venue.title}
            className="group relative h-52 rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs"
          >
            <img
              src={venue.image}
              alt={venue.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-x-4 bottom-4 glass-panel rounded-xl px-4 py-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-stone-900">{venue.title}</h3>
                <p className="text-xs text-stone-600">{venue.subtitle}</p>
              </div>
              <span className="text-xs font-medium text-stone-700 bg-white/80 px-2.5 py-1 rounded-lg border border-stone-200/80">
                Active Venue
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

