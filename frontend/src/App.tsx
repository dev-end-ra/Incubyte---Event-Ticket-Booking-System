import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import { AdminConsoleView } from './components/AdminConsoleView';
import { AuthScreen } from './components/AuthScreen';
import { BookTicketsModal } from './components/BookTicketsModal';
import { EventCard } from './components/EventCard';
import { MyBookingsView } from './components/MyBookingsView';
import { type ActiveTab, Navbar } from './components/Navbar';
import { SearchFilterBar } from './components/SearchFilterBar';
import { EventGridSkeleton } from './components/ui/Skeletons';
import { Toast } from './components/ui/Toast';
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

  function handleAuthenticated(auth: AuthResponse) {
    localStorage.setItem(STORAGE_TOKEN_KEY, auth.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
    setActiveTab('events');
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
    setEvents([]);
    setBookings([]);
    setAdminEvents([]);
  }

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

  async function handleSearch() {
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
  }

  async function handleResetFilters() {
    setFilters(EMPTY_FILTERS);
    await loadUpcomingEvents();
  }

  async function refreshAll() {
    await Promise.all([loadUpcomingEvents(), loadBookings(), loadAdminEvents()]);
  }

  async function handleBookTickets(eventId: string, tickets: number) {
    if (!token) return;
    await api.bookTickets(token, eventId, tickets);
    setSelectedEvent(null);
    showToast('success', `Booked ${tickets} ticket(s).`);
    await refreshAll();
  }

  async function handleCancelBooking(bookingId: string) {
    if (!token) return;
    try {
      await api.cancelBooking(token, bookingId);
      showToast('success', 'Booking cancelled and seats returned.');
      await refreshAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  }

  async function handleCreateEvent(payload: EventFormPayload) {
    if (!token) return;
    await api.createEvent(token, payload);
    showToast('success', 'Event created.');
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  }

  async function handleUpdateEvent(id: string, payload: Partial<EventFormPayload>) {
    if (!token) return;
    await api.updateEvent(token, id, payload);
    showToast('success', 'Event updated.');
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  }

  async function handleDeleteEvent(id: string) {
    if (!token) return;
    try {
      await api.deleteEvent(token, id);
      showToast('success', 'Event deleted.');
      await refreshAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete event');
    }
  }

  async function handleAddSeats(id: string, seats: number) {
    if (!token) return;
    await api.addSeats(token, id, seats);
    showToast('success', `Added ${seats} seats.`);
    await Promise.all([loadUpcomingEvents(), loadAdminEvents()]);
  }

  if (!token || !user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      {toast && <Toast type={toast.type} message={toast.message} />}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {activeTab === 'events' && (
          <div key="events" className="space-y-6 animate-fade-in">
            <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                  Upcoming Events
                </h1>
                <p className="text-stone-500 text-sm mt-1">
                  Browse upcoming events and reserve your seats.
                </p>
              </div>
              <span className="text-xs font-medium text-stone-500">
                {events.length} {events.length === 1 ? 'event' : 'events'}
              </span>
            </section>

            <SearchFilterBar
              filters={filters}
              onChange={setFilters}
              onSearch={handleSearch}
              onReset={handleResetFilters}
            />

            {loadingEvents ? (
              <EventGridSkeleton />
            ) : events.length === 0 ? (
              <div className="rounded-xl bg-white border border-stone-200 p-12 text-center space-y-3 animate-fade-in">
                <img
                  src="/assets/empty-bookings.jpg"
                  alt="No matching events illustration"
                  className="w-24 h-24 mx-auto object-contain"
                />
                <h3 className="text-base font-semibold text-stone-900">
                  No matching events found
                </h3>
                <p className="text-sm text-stone-500">
                  Try clearing or adjusting your search filters.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {events.map((ev, index) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    index={index}
                    onBookClick={setSelectedEvent}
                  />
                ))}
              </section>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div key="bookings" className="space-y-6 animate-fade-in">
            <section>
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                My Bookings
              </h1>
              <p className="text-stone-500 text-sm mt-1">
                View your ticket bookings or cancel upcoming reservations.
              </p>
            </section>

            <MyBookingsView
              bookings={bookings}
              loading={loadingBookings}
              onCancelBooking={handleCancelBooking}
            />
          </div>
        )}

        {activeTab === 'admin' && user.role === 'admin' && (
          <div key="admin" className="space-y-6 animate-fade-in">
            <section>
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Admin Console
              </h1>
              <p className="text-stone-500 text-sm mt-1">
                Create, update, or remove events and manage seat inventory.
              </p>
            </section>

            <AdminConsoleView
              events={adminEvents}
              onCreateEvent={handleCreateEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddSeats={handleAddSeats}
            />
          </div>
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
