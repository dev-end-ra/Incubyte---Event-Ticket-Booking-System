import type {
  AuthResponse,
  BookingItem,
  EventFormPayload,
  EventItem,
  EventSearchFilters,
} from '../types/api';

const API_BASE = '/api';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  register(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getUpcomingEvents(token: string, includePast = false): Promise<{ events: EventItem[] }> {
    const suffix = includePast ? '?includePast=true' : '';
    return request<{ events: EventItem[] }>(`/events${suffix}`, {}, token);
  },

  searchEvents(
    token: string,
    filters: Partial<EventSearchFilters>
  ): Promise<{ events: EventItem[] }> {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set('name', filters.name.trim());
    if (filters.venue?.trim()) params.set('venue', filters.venue.trim());
    if (filters.category?.trim()) params.set('category', filters.category.trim());
    if (filters.startDate) params.set('startDate', new Date(filters.startDate).toISOString());
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      params.set('endDate', end.toISOString());
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      params.set('minPrice', filters.minPrice);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      params.set('maxPrice', filters.maxPrice);
    }

    const qs = params.toString();
    return request<{ events: EventItem[] }>(
      qs ? `/events/search?${qs}` : '/events',
      {},
      token
    );
  },

  createEvent(token: string, payload: EventFormPayload): Promise<EventItem> {
    return request<EventItem>(
      '/events',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateEvent(
    token: string,
    eventId: string,
    payload: Partial<EventFormPayload>
  ): Promise<EventItem> {
    return request<EventItem>(
      `/events/${eventId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  deleteEvent(token: string, eventId: string): Promise<{ message: string }> {
    return request<{ message: string }>(
      `/events/${eventId}`,
      { method: 'DELETE' },
      token
    );
  },

  bookTickets(token: string, eventId: string, tickets: number): Promise<BookingItem> {
    return request<BookingItem>(
      `/events/${eventId}/book`,
      { method: 'POST', body: JSON.stringify({ tickets }) },
      token
    );
  },

  addSeats(token: string, eventId: string, seats: number): Promise<EventItem> {
    return request<EventItem>(
      `/events/${eventId}/add-seats`,
      { method: 'POST', body: JSON.stringify({ seats }) },
      token
    );
  },

  getMyBookings(token: string): Promise<{ bookings: BookingItem[] }> {
    return request<{ bookings: BookingItem[] }>('/bookings/me', {}, token);
  },

  cancelBooking(token: string, bookingId: string): Promise<BookingItem> {
    return request<BookingItem>(
      `/bookings/${bookingId}/cancel`,
      { method: 'POST' },
      token
    );
  },
};
