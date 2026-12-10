import { CalendarDays, Ticket } from 'lucide-react';

interface HeroBannerProps {
  eventCount: number;
  totalSeats: number;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const QUICK_CATEGORIES = [
  { label: 'All Events', value: '' },
  { label: 'Concerts', value: 'concert' },
  { label: 'Conferences', value: 'conference' },
  { label: 'Sports', value: 'sports' },
  { label: 'Theatre', value: 'theatre' },
];

export function HeroBanner({
  eventCount,
  totalSeats,
  selectedCategory,
  onSelectCategory,
}: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-stone-200/80 shadow-sm animate-fade-up">
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/assets/hero-pavilion.jpg"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/assets/hero-reel.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-r from-stone-50/92 via-stone-50/78 to-stone-50/35" />

      <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-4">
          <div className="glass-pill inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium text-stone-700 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            Live Season 2026
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
            Reserve seats for the season&apos;s best live experiences
          </h1>

          <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
            Browse concerts, conferences, championship sports, and theatre premieres with instant seat allocation and flexible pre-event cancellation.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {QUICK_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => onSelectCategory(cat.value)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'glass-pill text-stone-700 hover:bg-white hover:-translate-y-0.5'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 sm:p-5 flex items-center gap-5 shrink-0 animate-float-slow">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900/90 text-white flex items-center justify-center">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-stone-900 tabular-nums">
                {eventCount}
              </div>
              <div className="text-xs text-stone-500">Upcoming events</div>
            </div>
          </div>

          <div className="h-9 w-px bg-stone-300/70" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 text-stone-800 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-stone-900 tabular-nums">
                {totalSeats}
              </div>
              <div className="text-xs text-stone-500">Seats open</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

