import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from './api/client';
import { AdminConsoleView } from './components/AdminConsoleView';
import { AuthScreen } from './components/AuthScreen';
import { BookTicketsModal } from './components/BookTicketsModal';
import { EventCard } from './components/EventCard';
import { MyBookingsView } from './components/MyBookingsView';
import { type ActiveTab, Navbar } from './components/Navbar';
import { SearchFilterBar } from './components/SearchFilterBar';
import type {
  AuthResponse,
  BookingItem,
  EventFormPayload,
  EventItem,
  EventSearchFilters,
  User,
} from './types/api';

const EMPTY_FILTERS: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const STORAGE_TOKEN_KEY = 'stagepass_token';
const STORAGE_USER_KEY = 'stagepass_user';

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_TOKEN_KEY)
  );
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('events');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [adminEvents, setAdminEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [filters, setFilters] = useState<EventSearchFilters>(EMPTY_FILTERS);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 4000);
  }, []);

  const handleAuthenticated = (auth: AuthResponse) => {
    localStorage.setItem(STORAGE_TOKEN_KEY, auth.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
    setActiveTab('events');
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
    setEvents([]);
    setBookings([]);
    setAdminEvents([]);
  };

  const loadUpcomingEvents = useCallback(async () => {
    if (!token) return;
    setLoadingEvents(true);
    try {
      const data = await api.getUpcomingEvents(token);
      setEvents(data.events);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoadingEvents(false);
    }
  }, [token, showToast]);

  const loadAdminEvents = useCallback(async () => {
    if (!token || user?.role !== 'admin') return;
    try {
      const data = await api.getUpcomingEvents(token, true);
      setAdminEvents(data.events);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load admin events');
    }
  }, [token, user?.role, showToast]);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const data = await api.getMyBookings(token);
      setBookings(data.bookings);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    if (!token) return;
    loadUpcomingEvents();
    loadBookings();
    if (user?.role === 'admin') {
      loadAdminEvents();
    }
  }, [token, user?.role, loadUpcomingEvents, loadBookings, loadAdminEvents]);

  const handleSearch = async () => {
    if (!token) return;
    setLoadingEvents(true);
    try {
      const data = await api.searchEvents(token, filters);
      setEvents(data.events);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleResetFilters = async () => {
    setFilters(EMPTY_FILTERS);
    await loadUpcomingEvents();
  };

  const handleBookTickets = async (eventId: string, tickets: number) => {
    if (!token) return;
    await api.bookTickets(token, eventId, tickets);
    setSelectedEvent(null);
    showToast('success', `Successfully booked ${tickets} ticket(s)!`);
    await Promise.all([loadUpcomingEvents(), loadBookings(), loadAdminEvents()]);
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!token) return;
    try {
      await api.cancelBooking(token, bookingId);
      showToast('success', 'Booking cancelled and seats returned.');
      await Promise.all([loadUpcomingEvents(), loadBookings(), loadAdminEvents()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  };

  const handleCreateEvent = async (payload: EventFormPayload) => {
    if (!token) return;
    await api.createEvent(token, payload);
    showToast('success', 'Event created successfully.');
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  };

  const handleUpdateEvent = async (id: string, payload: Partial<EventFormPayload>) => {
    if (!token) return;
    await api.updateEvent(token, id, payload);
    showToast('success', 'Event updated successfully.');
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!token) return;
    try {
      await api.deleteEvent(token, id);
      showToast('success', 'Event deleted.');
      await Promise.all([loadUpcomingEvents(), loadAdminEvents(), loadBookings()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  const handleAddSeats = async (id: string, seats: number) => {
    if (!token) return;
    await api.addSeats(token, id, seats);
    showToast('success', `Added ${seats} seats.`);
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  };

  if (!token || !user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            role="status"
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/95 border-rose-500/40 text-rose-200'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {activeTab === 'events' && (
          <>
            <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white">
                  Upcoming Events
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                  Browse live events and reserve seats before they sell out.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full">
                <CalendarDays className="w-4 h-4" />
                {events.length} {events.length === 1 ? 'event' : 'events'} shown
              </div>
            </section>

            <SearchFilterBar
              filters={filters}
              onChange={setFilters}
              onSearch={handleSearch}
              onReset={handleResetFilters}
            />

            {loadingEvents ? (
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-12 text-center text-slate-400">
                Loading upcoming events...
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-12 text-center">
                <h3 className="text-lg font-semibold text-white">
                  No matching upcoming events
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Try clearing or adjusting your search filters.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {events.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    onBookClick={setSelectedEvent}
                  />
                ))}
              </section>
            )}
          </>
        )}

        {activeTab === 'bookings' && (
          <>
            <section>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">
                My Bookings
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Review your ticket reservations or cancel eligible upcoming bookings.
              </p>
            </section>

            <MyBookingsView
              bookings={bookings}
              loading={loadingBookings}
              onCancelBooking={handleCancelBooking}
            />
          </>
        )}

        {activeTab === 'admin' && user.role === 'admin' && (
          <>
            <section>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">
                Admin Console
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Manage events, seat allocations, and schedules across StagePass.
              </p>
            </section>

            <AdminConsoleView
              events={adminEvents}
              onCreateEvent={handleCreateEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddSeats={handleAddSeats}
            />
          </>
        )}
      </main>

      {selectedEvent && (
        <BookTicketsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleBookTickets}
        />
      )}
    </div>
  );
}
