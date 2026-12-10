import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { EventFormPayload, EventItem } from '../types/api';
import {
  formatCurrency,
  formatDateTime,
  getCategoryBadgeClass,
} from '../utils/formatters';

interface AdminConsoleViewProps {
  events: EventItem[];
  onCreateEvent: (payload: EventFormPayload) => Promise<void>;
  onUpdateEvent: (id: string, payload: Partial<EventFormPayload>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onAddSeats: (id: string, seats: number) => Promise<void>;
}

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '50',
  seatsAvailable: '100',
};

function toLocalDateTimeInput(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const offsetMs = dt.getTimezoneOffset() * 60000;
  return new Date(dt.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function AdminConsoleView({
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats,
}: AdminConsoleViewProps) {
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [seatTarget, setSeatTarget] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('50');
  const [seatError, setSeatError] = useState<string | null>(null);

  function openCreateModal() {
    setEditingEvent(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
    setShowFormModal(true);
  }

  function openEditModal(ev: EventItem) {
    setEditingEvent(ev);
    setFormState({
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      dateTime: toLocalDateTimeInput(ev.dateTime),
      ticketPrice: String(ev.ticketPrice),
      seatsAvailable: String(ev.seatsAvailable),
    });
    setFormError(null);
    setShowFormModal(true);
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const payload: EventFormPayload = {
        eventCode: formState.eventCode.trim(),
        name: formState.name.trim(),
        venue: formState.venue.trim(),
        category: formState.category,
        dateTime: new Date(formState.dateTime).toISOString(),
        ticketPrice: Number(formState.ticketPrice),
        seatsAvailable: Number(formState.seatsAvailable),
      };

      if (editingEvent) {
        await onUpdateEvent(editingEvent.id, payload);
      } else {
        await onCreateEvent(payload);
      }
      setShowFormModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setSaving(false);
    }
  }

  async function handleSeatSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!seatTarget) return;
    setSeatError(null);
    try {
      await onAddSeats(seatTarget.id, Number(seatsToAdd));
      setSeatTarget(null);
    } catch (err) {
      setSeatError(err instanceof Error ? err.message : 'Failed to add seats');
    }
  }

  const inputClass =
    'w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-white border border-stone-200 p-5">
        <div>
          <h2 className="text-base font-semibold text-stone-900">Manage Events</h2>
          <p className="text-sm text-stone-500">
            Add new events, edit details, allocate seats, or remove events.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-sm font-medium text-white transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Event
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500 border-b border-stone-200">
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
          <tbody className="divide-y divide-stone-200">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-stone-50/70 transition">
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
                      onClick={() => {
                        setSeatTarget(ev);
                        setSeatsToAdd('50');
                        setSeatError(null);
                      }}
                      className="px-2.5 py-1 rounded-md bg-white hover:bg-stone-50 border border-stone-300 text-xs font-medium text-stone-700 cursor-pointer"
                    >
                      + Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(ev)}
                      className="px-2.5 py-1 rounded-md bg-white hover:bg-stone-50 border border-stone-300 text-xs font-medium text-stone-700 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="px-2.5 py-1 rounded-md bg-white hover:bg-red-50 border border-stone-300 hover:border-red-300 text-xs font-medium text-red-700 cursor-pointer"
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

      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl bg-white border border-stone-200 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-stone-900">
                {editingEvent ? 'Update Event' : 'Create New Event'}
              </h3>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1 rounded-md text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Event Code
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.eventCode}
                    onChange={(e) =>
                      setFormState({ ...formState, eventCode: e.target.value })
                    }
                    placeholder="CONC-2026-01"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Category
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="concert">Concert</option>
                    <option value="conference">Conference</option>
                    <option value="sports">Sports</option>
                    <option value="theatre">Theatre</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Summer Jazz Festival"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Venue
                </label>
                <input
                  type="text"
                  required
                  value={formState.venue}
                  onChange={(e) => setFormState({ ...formState, venue: e.target.value })}
                  placeholder="Grand Opera Arena"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Ticket Price ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formState.ticketPrice}
                    onChange={(e) =>
                      setFormState({ ...formState, ticketPrice: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Seats Available
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={formState.seatsAvailable}
                    onChange={(e) =>
                      setFormState({ ...formState, seatsAvailable: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formState.dateTime}
                    onChange={(e) =>
                      setFormState({ ...formState, dateTime: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-stone-50 border border-stone-300 text-sm font-medium text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-sm font-medium text-white cursor-pointer"
                >
                  {saving
                    ? 'Saving...'
                    : editingEvent
                      ? 'Save Changes'
                      : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {seatTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl bg-white border border-stone-200 p-6 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">Add Seats</h3>
            <p className="text-xs text-stone-500 mt-1">
              {seatTarget.name} ({seatTarget.seatsAvailable} seats available)
            </p>

            {seatError && (
              <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                {seatError}
              </div>
            )}

            <form onSubmit={handleSeatSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Seats to add
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSeatTarget(null)}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-stone-50 border border-stone-300 text-sm font-medium text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-sm font-medium text-white cursor-pointer"
                >
                  Add Seats
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
