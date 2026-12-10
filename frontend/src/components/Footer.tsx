import type { ActiveTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: ActiveTab) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-stone-200/80 bg-white/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="StagePass logo"
            className="w-6 h-6 rounded-md border border-stone-200 object-cover"
          />
          <span className="font-semibold text-stone-800">StagePass</span>
          <span>·</span>
          <span>Event Ticket Booking Platform</span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="#events"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('events');
            }}
            className="hover:text-stone-900 transition-colors"
          >
            Upcoming Events
          </a>
          <a
            href="#bookings"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('bookings');
            }}
            className="hover:text-stone-900 transition-colors"
          >
            My Bookings
          </a>
        </div>
      </div>
    </footer>
  );
}
