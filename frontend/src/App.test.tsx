import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { api } from './api/client';
import type { BookingItem, EventItem } from './types/api';

vi.mock('./api/client', () => ({
  api: {
    register: vi.fn(),
    login: vi.fn(),
    getUpcomingEvents: vi.fn(),
    searchEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    bookTickets: vi.fn(),
    addSeats: vi.fn(),
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const mockedApi = vi.mocked(api);

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const pastIso = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents: EventItem[] = [
  {
    id: 'ev-1',
    eventCode: 'CONC-1',
    name: 'Synthwave Live',
    venue: 'Starlight Arena',
    category: 'concert',
    dateTime: futureIso(5),
    ticketPrice: 50,
    seatsAvailable: 10,
    createdAt: futureIso(-1),
    updatedAt: futureIso(-1),
  },
  {
    id: 'ev-2',
    eventCode: 'CONF-2',
    name: 'Sold Out Summit',
    venue: 'Tech Hall',
    category: 'conference',
    dateTime: futureIso(8),
    ticketPrice: 120,
    seatsAvailable: 0,
    createdAt: futureIso(-1),
    updatedAt: futureIso(-1),
  },
  {
    id: 'ev-3',
    eventCode: 'PAST-3',
    name: 'Started Show',
    venue: 'Old Stage',
    category: 'theatre',
    dateTime: pastIso(1),
    ticketPrice: 35,
    seatsAvailable: 20,
    createdAt: futureIso(-2),
    updatedAt: futureIso(-2),
  },
];

const sampleBookings: BookingItem[] = [
  {
    id: 'bk-1',
    userId: 'usr-1',
    eventId: 'ev-1',
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-1',
      eventCode: 'CONC-1',
      name: 'Synthwave Live',
      venue: 'Starlight Arena',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 50,
    },
  },
];

describe('StagePass Frontend SPA', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('allows signing in, hides Admin Console for standard users, and disables sold-out/started buttons', async () => {
    const user = userEvent.setup();
    mockedApi.login.mockResolvedValue({
      token: 'jwt-user',
      user: {
        id: 'usr-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        createdAt: new Date().toISOString(),
      },
    });
    mockedApi.getUpcomingEvents.mockResolvedValue({ events: sampleEvents });
    mockedApi.getMyBookings.mockResolvedValue({ bookings: sampleBookings });

    render(<App />);

    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in to stagepass/i }));

    await waitFor(() => {
      expect(screen.getByText('Synthwave Live')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /admin console/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book tickets/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled();
  });

  it('books tickets through modal and supports cancelling on My Bookings', async () => {
    const user = userEvent.setup();
    localStorage.setItem('stagepass_token', 'jwt-user');
    localStorage.setItem(
      'stagepass_user',
      JSON.stringify({
        id: 'usr-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        createdAt: new Date().toISOString(),
      })
    );

    mockedApi.getUpcomingEvents.mockResolvedValue({ events: [sampleEvents[0]] });
    mockedApi.getMyBookings.mockResolvedValue({ bookings: sampleBookings });
    mockedApi.bookTickets.mockResolvedValue(sampleBookings[0]);
    mockedApi.cancelBooking.mockResolvedValue({
      ...sampleBookings[0],
      status: 'cancelled',
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Synthwave Live')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /book tickets/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText('$100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    await waitFor(() => {
      expect(mockedApi.bookTickets).toHaveBeenCalledWith('jwt-user', 'ev-1', 2);
    });

    await user.click(screen.getByRole('button', { name: /my bookings/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    await waitFor(() => {
      expect(mockedApi.cancelBooking).toHaveBeenCalledWith('jwt-user', 'bk-1');
    });
  });

  it('shows Admin Console for admin users with create, edit, delete, and add-seats controls', async () => {
    const user = userEvent.setup();
    localStorage.setItem('stagepass_token', 'jwt-admin');
    localStorage.setItem(
      'stagepass_user',
      JSON.stringify({
        id: 'adm-1',
        name: 'Admin',
        email: 'admin@eventhub.com',
        role: 'admin',
        createdAt: new Date().toISOString(),
      })
    );

    mockedApi.getUpcomingEvents.mockResolvedValue({ events: [sampleEvents[0]] });
    mockedApi.getMyBookings.mockResolvedValue({ bookings: [] });

    render(<App />);

    const adminTab = await screen.findByRole('button', { name: /admin console/i });
    await user.click(adminTab);

    expect(screen.getByRole('button', { name: /add new event/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /seats/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add new event/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
