import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { EventFormPayload, EventItem } from '../types/api';
import {
  formatCurrency,
  formatDateTime,
  getCategoryBadgeClass,
} from '../utils/formatters';
import { AddSeatsModal } from './admin/AddSeatsModal';
import { EventFormModal } from './admin/EventFormModal';
import { primaryBtnClass } from './ui/styles';

interface AdminConsoleViewProps {
  events: EventItem[];
  onCreateEvent: (payload: EventFormPayload) => Promise<void>;
  onUpdateEvent: (id: string, payload: Partial<EventFormPayload>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onAddSeats: (id: string, seats: number) => Promise<void>;
}

export function AdminConsoleView({
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats,
}: AdminConsoleViewProps) {
  const [formTarget, setFormTarget] = useState<EventItem | null | undefined>(
    undefined
  );
  const [seatTarget, setSeatTarget] = useState<EventItem | null>(null);

  async function handleSaveEvent(payload: EventFormPayload, existingId?: string) {
    if (existingId) {
      await onUpdateEvent(existingId, payload);
    } else {
      await onCreateEvent(payload);
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="text-base font-semibold text-stone-900">Manage Events</h2>
          <p className="text-sm text-stone-500">
            Add new events, edit details, allocate seats, or remove events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormTarget(null)}
          className={`${primaryBtnClass} shrink-0`}
        >
          <Plus className="w-4 h-4" />
          Add New Event
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200/90 bg-white/85 backdrop-blur-md shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50/90 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/70">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-stone-50/80 transition-colors">
                <td className="px-4 py-3.5 font-mono text-xs text-stone-600">
                  {ev.eventCode}
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-medium text-stone-900">{ev.name}</div>
                  <div className="text-xs text-stone-500">{ev.venue}</div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${getCategoryBadgeClass(
                      ev.category
                    )}`}
                  >
                    {ev.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-stone-600 whitespace-nowrap">
                  {formatDateTime(ev.dateTime)}
                </td>
                <td className="px-4 py-3.5 font-medium text-stone-900 tabular-nums">
                  {formatCurrency(ev.ticketPrice)}
                </td>
                <td className="px-4 py-3.5 font-medium text-stone-900 tabular-nums">
                  {ev.seatsAvailable}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSeatTarget(ev)}
                      className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-stone-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-stone-300 text-xs font-medium text-stone-700 transition-all cursor-pointer"
                    >
                      + Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormTarget(ev)}
                      className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-stone-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-stone-300 text-xs font-medium text-stone-700 transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-red-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-stone-300 hover:border-red-300 text-xs font-medium text-red-700 transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formTarget !== undefined && (
        <EventFormModal
          event={formTarget}
          onClose={() => setFormTarget(undefined)}
          onSave={handleSaveEvent}
        />
      )}

      {seatTarget && (
        <AddSeatsModal
          event={seatTarget}
          onClose={() => setSeatTarget(null)}
          onAddSeats={onAddSeats}
        />
      )}
    </div>
  );
}
