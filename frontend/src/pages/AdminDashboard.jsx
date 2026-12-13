
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

const emptyForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  date_time: "",
  ticket_price: "",
  seats_available: "",
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [addSeatsId, setAddSeatsId] = useState(null);
  const [extraSeats, setExtraSeats] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("access_token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const getErrorMessage = (data) => {
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item) => `${item.loc?.join(".")}: ${item.msg}`)
        .join(" | ");
    }

    return data.detail || data.message || "Something went wrong.";
  };

  // Fetch events
  const fetchEvents = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/events`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/analytics/summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setAnalytics(data);
    } catch (err) {
      console.error("Analytics error:", err);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchAnalytics();
  }, []);

  // Form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  // Create or update event
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      event_code: formData.event_code.trim(),
      name: formData.name.trim(),
      venue: formData.venue.trim(),
      category: formData.category.trim(),
      date_time: new Date(formData.date_time).toISOString(),
      ticket_price: Number(formData.ticket_price),
      seats_available: Number(formData.seats_available),
    };

    try {
      const url = editingId
        ? `${API_URL}/api/events/${editingId}`
        : `${API_URL}/api/events`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setMessage(
        editingId
          ? "Event updated successfully."
          : "Event created successfully."
      );

      resetForm();
      await fetchEvents();
      await fetchAnalytics();

    } catch (err) {
      setError(err.message || "Unable to save event.");
    } finally {
      setSaving(false);
    }
  };

  // Edit event
  const handleEdit = (event) => {
    setEditingId(event.id);

    setFormData({
      event_code: event.event_code || "",
      name: event.name || "",
      venue: event.venue || "",
      category: event.category || "",
      date_time: event.date_time
        ? new Date(event.date_time).toISOString().slice(0, 16)
        : "",
      ticket_price: event.ticket_price ?? "",
      seats_available: event.seats_available ?? "",
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete event
  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/events/${eventId}`,
        {
          method: "DELETE",
          headers,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(getErrorMessage(data));
      }

      setMessage("Event deleted successfully.");

      await fetchEvents();
      await fetchAnalytics();

    } catch (err) {
      setError(err.message || "Unable to delete event.");
    }
  };

  // Add seats
  const handleAddSeats = async (eventId) => {
    const seats = Number(extraSeats);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a valid number of seats.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/events/${eventId}/add-seats`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ seats }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setMessage("Seats added successfully.");
      setAddSeatsId(null);
      setExtraSeats("");

      await fetchEvents();

    } catch (err) {
      setError(err.message || "Unable to add seats.");
    }
  };

  // Analytics card data
  const stats = [
    {
      label: "Total Events",
      value: analytics?.total_events ?? "--",
      icon: "📅",
    },
    {
      label: "Registered Users",
      value: analytics?.total_users ?? "--",
      icon: "👥",
    },
    {
      label: "Total Bookings",
      value: analytics?.total_bookings ?? "--",
      icon: "🎟️",
    },
    {
      label: "Confirmed Bookings",
      value: analytics?.confirmed_bookings ?? "--",
      icon: "✓",
    },
    {
      label: "Cancelled Bookings",
      value: analytics?.cancelled_bookings ?? "--",
      icon: "✕",
    },
    {
      label: "Total Revenue",
      value: analytics
        ? `₹${Number(analytics.total_revenue).toLocaleString("en-IN")}`
        : "--",
      icon: "₹",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080f1e] text-white px-4 md:px-8 py-6">

      <div className="max-w-7xl mx-auto">

        {/* Dashboard Header */}
        <div className="mb-7">
          <p className="text-cyan-400 text-[10px] font-semibold tracking-widest">
            EVENTSPHERE ADMINISTRATION
          </p>

          <h1 className="text-2xl font-bold mt-2">
            Admin Dashboard
          </h1>

          <p className="text-gray-400 text-[11px] mt-1">
            Monitor your platform and manage events.
          </p>
        </div>

        {/* Analytics */}
        <section className="mb-9">

          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-base font-bold">
                Platform Overview
              </h2>
              <p className="text-[10px] text-gray-400 mt-1">
                Real-time platform statistics
              </p>
            </div>

            <button
              type="button"
              onClick={fetchAnalytics}
              className="text-[10px] text-cyan-400 hover:text-cyan-300"
            >
              ↻ Refresh
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10
                bg-white/[0.05] backdrop-blur-xl p-4
                hover:border-cyan-400/30 transition"
              >
                <div className="flex justify-between items-center">
                  <p className="text-[10px] text-gray-400">
                    {item.label}
                  </p>

                  <span className="text-sm text-cyan-400">
                    {item.icon}
                  </span>
                </div>

                <h3 className="text-xl md:text-2xl font-bold
                text-cyan-400 mt-3">
                  {item.value}
                </h3>
              </div>
            ))}

          </div>

          {!analytics && (
            <p className="text-[10px] text-gray-500 mt-3">
              Analytics data is unavailable. Check the analytics API and refresh.
            </p>
          )}

        </section>

        {/* Notifications */}
        {error && (
          <div className="mb-4 p-3 rounded-lg border border-red-500/40
          bg-red-500/10 text-red-300 text-[11px] break-words">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 p-3 rounded-lg border border-green-500/40
          bg-green-500/10 text-green-300 text-[11px]">
            {message}
          </div>
        )}

        {/* Create / Update Event */}
        <section className="rounded-2xl border border-white/10
        bg-white/[0.05] backdrop-blur-xl p-5 md:p-6 mb-9">

          <div className="flex justify-between items-center mb-5">
            <h2 className="text-base font-bold">
              {editingId ? "Update Event" : "Create New Event"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] text-gray-400 hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              <input
                type="text"
                name="event_code"
                value={formData.event_code}
                onChange={handleChange}
                placeholder="Event Code"
                required
                minLength={2}
                maxLength={50}
                className="admin-input"
              />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Event Name"
                required
                minLength={2}
                maxLength={150}
                className="admin-input"
              />

              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Category"
                required
                minLength={2}
                maxLength={50}
                className="admin-input"
              />

              <input
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                placeholder="Venue"
                required
                minLength={2}
                maxLength={150}
                className="admin-input"
              />

              <div>
                <label className="text-[10px] text-gray-400">
                  Event Date and Time
                </label>

                <input
                  type="datetime-local"
                  name="date_time"
                  value={formData.date_time}
                  onChange={handleChange}
                  required
                  className="admin-input mt-1"
                />
              </div>

              <input
                type="number"
                name="ticket_price"
                value={formData.ticket_price}
                onChange={handleChange}
                placeholder="Ticket Price (₹)"
                min="0"
                step="0.01"
                required
                className="admin-input"
              />

              <input
                type="number"
                name="seats_available"
                value={formData.seats_available}
                onChange={handleChange}
                placeholder="Available Seats"
                min="0"
                step="1"
                required
                className="admin-input"
              />

            </div>

            <div className="flex gap-2 mt-5">

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-cyan-500
                hover:bg-cyan-400 text-[#07111f] text-[11px]
                font-bold transition disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Event"
                    : "Create Event"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-lg border
                  border-white/20 text-[11px] hover:bg-white/10"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </section>

        {/* Manage Events */}
        <section>

          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-base font-bold">
                Manage Events
              </h2>
              <p className="text-[10px] text-gray-400 mt-1">
                View and manage all available events.
              </p>
            </div>

            <span className="text-[11px] text-cyan-400">
              {events.length} events
            </span>
          </div>

          {loading ? (
            <p className="text-xs text-gray-400 py-6">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-white/10
            bg-white/[0.04] p-8 text-center">
              <p className="text-gray-300 text-xs">
                No events available yet.
              </p>
              <p className="text-gray-500 text-[10px] mt-2">
                Create your first event using the form above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl border border-white/10
                  bg-white/[0.05] p-4"
                >

                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <span className="text-[9px] text-cyan-400
                      uppercase tracking-wider">
                        {event.category}
                      </span>

                      <h3 className="text-sm font-bold mt-1">
                        {event.name}
                      </h3>

                      <p className="text-[10px] text-gray-400 mt-1">
                        Code: {event.event_code}
                      </p>
                    </div>

                    <span className="text-[10px] text-green-400">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">

                    <div className="bg-black/20 rounded-lg p-2.5">
                      <p className="text-[9px] text-gray-500">Venue</p>
                      <p className="text-[10px] mt-1">{event.venue}</p>
                    </div>

                    <div className="bg-black/20 rounded-lg p-2.5">
                      <p className="text-[9px] text-gray-500">Ticket Price</p>
                      <p className="text-[10px] mt-1">
                        ₹{event.ticket_price}
                      </p>
                    </div>

                    <div className="bg-black/20 rounded-lg p-2.5">
                      <p className="text-[9px] text-gray-500">Available Seats</p>
                      <p className="text-[10px] mt-1">
                        {event.seats_available}
                      </p>
                    </div>

                    <div className="bg-black/20 rounded-lg p-2.5">
                      <p className="text-[9px] text-gray-500">Date</p>
                      <p className="text-[10px] mt-1">
                        {new Date(event.date_time).toLocaleString()}
                      </p>
                    </div>

                  </div>

                  {/* Add Seats */}
                  {addSeatsId === event.id && (
                    <div className="mt-3 flex gap-2">

                      <input
                        type="number"
                        min="1"
                        value={extraSeats}
                        onChange={(e) => setExtraSeats(e.target.value)}
                        placeholder="Number of seats"
                        className="admin-input flex-1"
                      />

                      <button
                        type="button"
                        onClick={() => handleAddSeats(event.id)}
                        className="px-3 rounded-lg bg-cyan-500
                        text-[#07111f] text-[10px] font-bold"
                      >
                        Add
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAddSeatsId(null);
                          setExtraSeats("");
                        }}
                        className="px-3 rounded-lg border
                        border-white/20 text-[10px]"
                      >
                        X
                      </button>

                    </div>
                  )}

                  {/* Event Actions */}
                  <div className="flex flex-wrap gap-2 mt-4">

                    <button
                      type="button"
                      onClick={() => handleEdit(event)}
                      className="px-3 py-2 rounded-lg bg-blue-500/15
                      text-blue-300 text-[10px] hover:bg-blue-500/25"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAddSeatsId(event.id);
                        setExtraSeats("");
                      }}
                      className="px-3 py-2 rounded-lg bg-cyan-500/15
                      text-cyan-300 text-[10px] hover:bg-cyan-500/25"
                    >
                      Add Seats
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(event.id)}
                      className="px-3 py-2 rounded-lg bg-red-500/15
                      text-red-300 text-[10px] hover:bg-red-500/25"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 mt-10 py-5 text-center">
          <p className="text-[10px] text-gray-500">
            © {new Date().getFullYear()} EventSphere Admin Panel
          </p>
        </footer>

      </div>

      <style>{`
        .admin-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 9px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          color: white;
          font-size: 11px;
          outline: none;
        }

        .admin-input:focus {
          border-color: #22d3ee;
        }

        .admin-input::placeholder {
          color: #9ca3af;
        }

        .admin-input option {
          background: #101c30;
          color: white;
        }
      `}</style>

    </div>
  );
}

export default AdminDashboard;
