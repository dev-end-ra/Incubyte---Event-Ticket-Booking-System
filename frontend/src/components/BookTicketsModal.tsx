import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { EventItem } from '../types/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface BookTicketsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookTicketsModal({
  event,
  onClose,
  onConfirm,
}: BookTicketsModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxSeats = event.seatsAvailable;
  const total = event.ticketPrice * tickets;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking');
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-stone-200 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-stone-500">{event.eventCode}</span>
            <h2 id="book-modal-title" className="text-lg font-semibold text-stone-900 mt-0.5">
              {event.name}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              {formatDateTime(event.dateTime)} · {event.venue}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="ticket-count-input"
              className="block text-xs font-medium text-stone-600 mb-2"
            >
              Tickets ({maxSeats} available)
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="p-2.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="ticket-count-input"
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                value={tickets}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setTickets(Number.isNaN(val) ? 1 : val);
                }}
                className="flex-1 text-center py-2 rounded-lg bg-white border border-stone-300 text-base font-semibold text-stone-900 tabular-nums focus:outline-none focus:border-stone-900"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => setTickets((prev) => Math.min(maxSeats, prev + 1))}
                className="p-2.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-stone-50 border border-stone-200 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-stone-500">
                {tickets} × {formatCurrency(event.ticketPrice)}
              </div>
              <div className="text-sm font-medium text-stone-700">Total</div>
            </div>
            <div className="text-xl font-bold text-stone-900 tabular-nums">
              {formatCurrency(total)}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white hover:bg-stone-50 border border-stone-300 text-sm font-medium text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || tickets < 1 || tickets > maxSeats}
              className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-sm font-medium text-white cursor-pointer"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
