
const API_BASE_URL = "http://127.0.0.1:8000/api";

// Common API request handler
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || `Request failed: ${response.status}`
    );
  }

  return data;
}

// Authentication
export const registerUser = (userData) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const loginUser = (credentials) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const getCurrentUser = (token) =>
  request("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// Events
export const getEvents = (token) =>
  request("/events", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const searchEvents = (filters, token) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  return request(`/events/search?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createEvent = (eventData, token) =>
  request("/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });

export const updateEvent = (eventId, eventData, token) =>
  request(`/events/${eventId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });

export const deleteEvent = (eventId, token) =>
  request(`/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const addEventSeats = (eventId, seats, token) =>
  request(`/events/${eventId}/add-seats`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ seats }),
  });

// Ticket bookings
export const bookTickets = (eventId, tickets, token) =>
  request(`/events/${eventId}/book`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tickets }),
  });

export const getMyBookings = (token) =>
  request("/bookings/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const cancelBooking = (bookingId, token) =>
  request(`/bookings/${bookingId}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
