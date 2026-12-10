import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { EventItem } from '../types/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { Modal } from './ui/Modal';
import { primaryBtnClass, secondaryBtnClass } from './ui/styles';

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
    <Modal
      eyebrow={event.eventCode}
      title={event.name}
      subtitle={`${formatDateTime(event.dateTime)} · ${event.venue}`}
      onClose={onClose}
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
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
              className="p-2.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 active:scale-95 transition-all cursor-pointer"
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
              className="p-2.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 active:scale-95 transition-all cursor-pointer"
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
          <div className="text-xl font-bold text-stone-900 tabular-nums transition-all">
            {formatCurrency(total)}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} className={secondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || tickets < 1 || tickets > maxSeats}
            className={primaryBtnClass}
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
