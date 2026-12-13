
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("access_token");
  const role = localStorage.getItem("user_role");

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#101c30]/90
    backdrop-blur-xl border-b border-white/10">

      <div className="max-w-7xl mx-auto px-6 md:px-10
      py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="text-2xl font-extrabold
        tracking-tight text-white">
          Event<span className="text-cyan-400">Sphere</span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-3 md:gap-7
        text-xs md:text-sm font-medium">

          <Link
            to="/"
            className="text-gray-200 hover:text-cyan-400 transition"
          >
            Home
          </Link>

          {token && role === "admin" ? (
            <>
              <Link
                to="/admin"
                className="text-gray-200 hover:text-cyan-400 transition"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/events"
                className="text-gray-200 hover:text-cyan-400 transition"
              >
                Events
              </Link>

              {token && (
                <Link
                  to="/my-bookings"
                  className="text-gray-200 hover:text-cyan-400 transition"
                >
                  My Bookings
                </Link>
              )}
            </>
          )}

          {!token ? (
            <>
              <Link
                to="/login"
                className="text-gray-200 hover:text-cyan-400 transition"
              >
                User Login
              </Link>

              <Link
                to="/admin-login"
                className="px-4 py-2 rounded-lg bg-cyan-500
                text-[#07111f] hover:bg-cyan-400 transition"
              >
                Admin Login
              </Link>

              <Link
                to="/register"
                className="hidden md:block px-4 py-2 rounded-lg
                border border-white/20 text-white
                hover:bg-white/10 transition"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg border
              border-red-400/40 text-red-400
              hover:bg-red-500/10 transition"
            >
              Logout
            </button>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
