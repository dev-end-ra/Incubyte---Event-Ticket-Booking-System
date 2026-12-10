import { useState } from 'react';
import { Pencil, Plus, PlusCircle, Trash2, X } from 'lucide-react';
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

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
    setShowFormModal(true);
  };

  const openEditModal = (ev: EventItem) => {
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
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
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
  };

  const handleSeatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatTarget) return;
    setSeatError(null);
    try {
      await onAddSeats(seatTarget.id, Number(seatsToAdd));
      setSeatTarget(null);
    } catch (err) {
      setSeatError(err instanceof Error ? err.message : 'Failed to add seats');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
        <div>
          <h2 className="text-xl font-bold text-white">Event Inventory & Capacity</h2>
          <p className="text-sm text-slate-400">
            Create new events, update schedules or pricing, allocate extra seats, or remove cancelled listings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Event
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-4 py-3.5">Code</th>
              <th className="px-4 py-3.5">Event</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Date & Time</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Seats</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-800/30 transition">
                <td className="px-4 py-3.5 font-mono text-xs text-indigo-300">
                  {ev.eventCode}
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-semibold text-white">{ev.name}</div>
                  <div className="text-xs text-slate-400">{ev.venue}</div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold border capitalize ${getCategoryBadgeClass(
                      ev.category
                    )}`}
                  >
                    {ev.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-300 whitespace-nowrap">
                  {formatDateTime(ev.dateTime)}
                </td>
                <td className="px-4 py-3.5 font-semibold text-white">
                  {formatCurrency(ev.ticketPrice)}
                </td>
                <td className="px-4 py-3.5 font-semibold text-slate-200">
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
                      title="Add Seats"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(ev)}
                      title="Edit Event"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      title="Delete Event"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                {editingEvent ? 'Update Event' : 'Create New Event'}
              </h3>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-sm text-rose-300"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  >
                    <option value="concert">Concert</option>
                    <option value="conference">Conference</option>
                    <option value="sports">Sports</option>
                    <option value="theatre">Theatre</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Summer Jazz Festival"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Venue
                </label>
                <input
                  type="text"
                  required
                  value={formState.venue}
                  onChange={(e) => setFormState({ ...formState, venue: e.target.value })}
                  placeholder="Grand Opera Arena"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-400 mb-1">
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-400 mb-1">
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formState.dateTime}
                    onChange={(e) =>
                      setFormState({ ...formState, dateTime: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-sm font-semibold text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Add Seats</h3>
            <p className="text-xs text-slate-400 mt-1">
              {seatTarget.name} (Currently {seatTarget.seatsAvailable} seats)
            </p>

            {seatError && (
              <div className="mt-3 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
                {seatError}
              </div>
            )}

            <form onSubmit={handleSeatSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Seats to Add
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSeatTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-sm font-semibold text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white cursor-pointer"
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
