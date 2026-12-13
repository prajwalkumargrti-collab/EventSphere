
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000";

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [quantities, setQuantities] = useState({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [bookingId, setBookingId] = useState(null);

  const token = localStorage.getItem("access_token");

  const fetchEvents = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/events`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load events.");
      }

      setEvents(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchEvents();
  }, []);

  const categories = useMemo(() => [
    "All",
    ...new Set(events.map((event) => event.category).filter(Boolean)),
  ], [events]);

  const filteredEvents = events.filter((event) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      event.name?.toLowerCase().includes(searchText) ||
      event.venue?.toLowerCase().includes(searchText) ||
      event.category?.toLowerCase().includes(searchText);

    return matchesSearch &&
      (category === "All" || event.category === category);
  });

  const handleBooking = async (eventId) => {
    setMessage("");
    setError("");

    const tickets = Number(quantities[eventId] ?? 1);
    const selectedEvent = events.find((event) => event.id === eventId);

    if (!Number.isInteger(tickets) || tickets < 1) {
      setError("Please enter a valid ticket quantity.");
      return;
    }

    if (!selectedEvent || tickets > selectedEvent.seats_available) {
      setError("Not enough seats available.");
      return;
    }

    setBookingId(eventId);

    try {
      const response = await fetch(
        `${API_URL}/api/events/${eventId}/book`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tickets }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Booking failed."
        );
      }

      setMessage(
        `Booking successful! Total amount: ₹${Number(data.total_price).toFixed(2)}`
      );

      setQuantities((previous) => ({
        ...previous,
        [eventId]: 1,
      }));

      await fetchEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d18] flex items-center justify-center text-white text-xs">
        <p className="text-blue-400 animate-pulse">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-white">

      <main className="mx-auto max-w-7xl px-6 py-9">

        <section className="mb-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-blue-400 font-semibold mb-3">
            Discover experiences
          </p>

          <h1 className="text-2xl font-bold">
            Find Your Next
            <span className="text-blue-400"> Experience.</span>
          </h1>

          <p className="mt-3 text-[11px] text-slate-400 max-w-xl">
            Explore exciting events, discover new experiences and
            reserve your tickets in just a few clicks.
          </p>
        </section>

        {message && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-xs text-green-300">
            {message}
            <Link to="/my-bookings" className="ml-2 underline">
              View bookings
            </Link>
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 flex flex-col md:flex-row gap-3">

          <input
            type="text"
            placeholder="Search events, venues or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-white outline-none focus:border-blue-400"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111a2b] px-4 py-3 text-xs text-white outline-none focus:border-blue-400"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </section>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold">Upcoming Events</h2>
          <span className="text-[11px] text-slate-400">
            {filteredEvents.length} events found
          </span>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <h3 className="text-sm font-semibold">No events found</h3>
            <p className="mt-2 text-[11px] text-slate-400">
              Try changing your search or category.
            </p>
          </div>
        ) : (

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#172b46]/90 to-[#101827]/95 p-5 shadow-xl transition duration-300 hover:-translate-y-1 hover:border-blue-400/50"
              >

                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-[10px] font-semibold text-blue-300">
                    {event.category || "General"}
                  </span>

                  <span className="text-[10px] text-slate-400">
                    {event.seats_available} seats left
                  </span>
                </div>

                <h3 className="text-[15px] font-bold group-hover:text-blue-300">
                  {event.name}
                </h3>

                <p className="mt-3 text-[11px] text-slate-400">
                  <span className="text-slate-300">Venue:</span>{" "}
                  {event.venue}
                </p>

                <p className="mt-2 text-[11px] text-slate-400">
                  <span className="text-slate-300">Date:</span>{" "}
                  {new Date(event.date_time).toLocaleString()}
                </p>

                <div className="my-5 flex items-center justify-between border-t border-white/10 pt-4">

                  <div>
                    <p className="text-[10px] text-slate-400">
                      Ticket price
                    </p>
                    <p className="text-lg font-bold text-blue-400">
                      ₹{Number(event.ticket_price).toFixed(2)}
                    </p>
                  </div>

                  <div className="text-right">
                    <label className="mb-2 block text-[10px] text-slate-400">
                      Tickets
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={event.seats_available}
                      value={quantities[event.id] ?? 1}
                      onChange={(e) =>
                        setQuantities((previous) => ({
                          ...previous,
                          [event.id]: e.target.value,
                        }))
                      }
                      className="w-20 rounded-lg border border-white/10 bg-[#080d18] px-3 py-2 text-xs text-center text-white outline-none focus:border-blue-400"
                    />
                  </div>

                </div>

                <button
                  onClick={() => handleBooking(event.id)}
                  disabled={
                    event.seats_available < 1 ||
                    bookingId === event.id
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-40"
                >
                  {bookingId === event.id
                    ? "Booking..."
                    : event.seats_available < 1
                      ? "Sold Out"
                      : "Book Tickets"}
                </button>

              </div>
            ))}

          </div>
        )}

      </main>

      <footer className="border-t border-white/10 mt-14 py-5 text-center text-[10px] text-slate-500">
        © 2026 EventSphere. All rights reserved.
      </footer>

    </div>
  );
}

export default Events;
