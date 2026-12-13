
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const token = localStorage.getItem("access_token");

  const fetchBookings = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load bookings.");
      }

      setBookings(await response.json());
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

    fetchBookings();
  }, []);

  const cancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    setError("");
    setMessage("");
    setCancellingId(bookingId);

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
            : "Cancellation failed."
        );
      }

      setMessage("Booking cancelled successfully.");
      await fetchBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d18] flex items-center justify-center text-blue-400 text-xs">
        Loading bookings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-white">

      <main className="mx-auto max-w-6xl px-6 py-9">

        <p className="text-[10px] uppercase tracking-[0.3em] text-blue-400 mb-3">
          Your activity
        </p>

        <h1 className="text-2xl font-bold">
          My Bookings
        </h1>

        <p className="mt-3 mb-8 text-[11px] text-slate-400">
          View and manage your event reservations.
        </p>

        {message && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-xs text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center">

            <h2 className="text-sm font-semibold">
              No bookings yet
            </h2>

            <p className="mt-2 text-[11px] text-slate-400">
              You haven't booked any events.
            </p>

            <Link
              to="/events"
              className="inline-block mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold hover:bg-blue-500"
            >
              Explore Events
            </Link>

          </div>
        ) : (

          <div className="space-y-4">

            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#172b46]/90 to-[#101827] p-5"
              >

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                  <div>
                    <p className="text-[10px] text-slate-400">
                      Booking ID: #{booking.id}
                    </p>

                    <h3 className="mt-2 text-[15px] font-semibold">
                      {booking.event?.name || `Event #${booking.event_id}`}
                    </h3>

                    <p className="mt-2 text-[11px] text-slate-400">
                      Tickets: {booking.tickets}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Total: ₹{Number(booking.total_price).toFixed(2)}
                    </p>

                    {booking.event?.date_time && (
                      <p className="mt-1 text-[11px] text-slate-400">
                        Date: {new Date(booking.event.date_time).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-3">

                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                        booking.status === "cancelled"
                          ? "bg-red-500/15 text-red-300"
                          : "bg-green-500/15 text-green-300"
                      }`}
                    >
                      {booking.status || "confirmed"}
                    </span>

                    {booking.status !== "cancelled" && (
                      <button
                        onClick={() => cancelBooking(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="rounded-lg border border-red-500/30 px-4 py-2 text-[11px] text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        {cancellingId === booking.id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </main>

      <footer className="mt-14 border-t border-white/10 py-5 text-center text-[10px] text-slate-500">
        © 2026 EventSphere. All rights reserved.
      </footer>

    </div>
  );
}

export default MyBookings;
