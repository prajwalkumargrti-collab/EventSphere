
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Authenticate using the existing login API
      const response = await fetch(
        "http://127.0.0.1:8000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invalid login credentials");
      }

      const token = data.access_token;

      // Verify admin role with the backend
      const userResponse = await fetch(
        "http://127.0.0.1:8000/api/auth/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error("Unable to verify your account.");
      }

      if (userData.role !== "admin") {
        throw new Error("Access denied. Admin account required.");
      }

      localStorage.setItem("access_token", token);
      localStorage.setItem("user_role", userData.role);

      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080f1e] flex items-center
    justify-center px-5 py-10 text-white">

      <div className="w-full max-w-md p-8 rounded-3xl
      bg-white/[0.06] border border-white/10 backdrop-blur-xl
      shadow-2xl">

        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl
          bg-cyan-500/15 flex items-center justify-center mb-4">
            <span className="text-3xl">🛡️</span>
          </div>

          <h1 className="text-2xl font-bold">Admin Portal</h1>

          <p className="text-gray-400 text-xs mt-2">
            Sign in to manage EventSphere
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="text-xs text-gray-300">
              Admin Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              required
              className="w-full mt-2 p-3 rounded-xl bg-[#101c30]
              border border-white/10 text-sm outline-none
              focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-xs text-gray-300">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              className="w-full mt-2 p-3 rounded-xl bg-[#101c30]
              border border-white/10 text-sm outline-none
              focus:border-cyan-400"
            />
          </div>

          {error && (
            <p className="text-red-400 text-xs">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-cyan-500
            hover:bg-cyan-400 text-[#07111f] font-bold
            text-sm transition disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Admin Sign In"}
          </button>

        </form>

        <div className="text-center mt-6">
          <Link
            to="/login"
            className="text-xs text-gray-400 hover:text-cyan-400"
          >
            Back to User Login
          </Link>
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;
