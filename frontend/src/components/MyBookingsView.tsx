import { Calendar, MapPin } from 'lucide-react';
import type { BookingItem } from '../types/api';
import {
  formatCurrency,
  formatDateTime,
  getCategoryBadgeClass,
} from '../utils/formatters';
import { BookingsSkeleton } from './ui/Skeletons';

interface MyBookingsViewProps {
  bookings: BookingItem[];
  loading: boolean;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

export function MyBookingsView({
  bookings,
  loading,
  onCancelBooking,
}: MyBookingsViewProps) {
  if (loading) {
    return <BookingsSkeleton />;
  }

  if (bookings.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center space-y-3 animate-fade-in">
        <img
          src="/assets/empty-bookings.jpg"
          alt="No bookings illustration"
          className="w-24 h-24 mx-auto object-contain rounded-xl"
        />
        <h3 className="text-base font-semibold text-stone-900">No bookings yet</h3>
        <p className="text-sm text-stone-500">
          Browse Upcoming Events to book tickets.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking, index) => {
        const hasEventStarted =
          new Date(booking.event.dateTime).getTime() <= Date.now();
        const canCancel = booking.status === 'confirmed' && !hasEventStarted;

        return (
          <div
            key={booking.id}
            style={{ animationDelay: `${Math.min(index * 45, 220)}ms` }}
            className="animate-fade-up rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/90 hover:border-stone-300 hover:shadow-md transition-all duration-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${getCategoryBadgeClass(
                    booking.event.category
                  )}`}
                >
                  {booking.event.category}
                </span>
                <span className="text-xs font-mono text-stone-500">
                  {booking.event.eventCode}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize border ${
                    booking.status === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-stone-100 text-stone-600 border-stone-200'
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <h3 className="text-base font-semibold text-stone-900">
                {booking.event.name}
              </h3>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-stone-400" />
                  {formatDateTime(booking.event.dateTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-stone-400" />
                  {booking.event.venue}
                </span>
              </div>

              <p className="text-xs text-stone-500">
                Booked on {formatDateTime(booking.bookedAt)}
              </p>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-5 pt-3 md:pt-0 border-t md:border-t-0 border-stone-200/70">
              <div className="text-left md:text-right">
                <div className="text-xs text-stone-500">
                  {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                </div>
                <div className="text-lg font-bold text-stone-900 tabular-nums">
                  {formatCurrency(booking.totalPrice)}
                </div>
              </div>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => onCancelBooking(booking.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/90 hover:bg-red-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-stone-300 hover:border-red-300 text-sm font-medium text-red-700 transition-all duration-150 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
