import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import type { BookingItem } from '../types/api';
import {
  formatCurrency,
  formatDateTime,
  getCategoryBadgeClass,
} from '../utils/formatters';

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
    return (
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-10 text-center text-slate-400">
        Loading your bookings...
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-12 text-center space-y-2">
        <Ticket className="w-10 h-10 text-slate-600 mx-auto" />
        <h3 className="text-lg font-semibold text-white">No bookings yet</h3>
        <p className="text-sm text-slate-400">
          Head over to Upcoming Events to reserve tickets for an event.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const hasEventStarted =
          new Date(booking.event.dateTime).getTime() <= Date.now();
        const canCancel = booking.status === 'confirmed' && !hasEventStarted;

        return (
          <div
            key={booking.id}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getCategoryBadgeClass(
                    booking.event.category
                  )}`}
                >
                  {booking.event.category}
                </span>
                <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {booking.event.eventCode}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${
                    booking.status === 'confirmed'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white">{booking.event.name}</h3>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  {formatDateTime(booking.event.dateTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-fuchsia-400" />
                  {booking.event.venue}
                </span>
              </div>

              <p className="text-xs text-slate-500">
                Booked on {formatDateTime(booking.bookedAt)}
              </p>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-5 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
              <div className="text-left md:text-right">
                <div className="text-xs text-slate-400">
                  {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                </div>
                <div className="text-xl font-extrabold text-white">
                  {formatCurrency(booking.totalPrice)}
                </div>
              </div>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => onCancelBooking(booking.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-sm font-semibold text-rose-300 transition cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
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
