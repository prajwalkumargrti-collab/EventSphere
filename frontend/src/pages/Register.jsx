
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message = Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join(", ")
          : typeof data.detail === "string"
            ? data.detail
            : "Registration failed. Please try again.";

        throw new Error(message);
      }

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080d18] flex items-center justify-center px-4 text-white">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-wide">
            Event<span className="text-blue-400">Sphere</span>
          </h1>

          <p className="text-gray-400 mt-2">
            Create your account and discover experiences.
          </p>
        </div>

        <div className="bg-white/[0.06] border border-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl">

          <h2 className="text-2xl font-semibold mb-2">
            Create Account
          </h2>

          <p className="text-gray-400 text-sm mb-7">
            Register to start booking your favourite events.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-5">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg p-3 mb-5">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="w-full bg-[#111a2b] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-400 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full bg-[#111a2b] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-400 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                minLength={8}
                required
                className="w-full bg-[#111a2b] border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-400 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg py-3 font-semibold transition shadow-lg shadow-blue-900/30"
            >
              {loading ? "Creating Account..." : "Register"}
            </button>

          </form>

          <p className="text-center text-gray-400 text-sm mt-7">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Login
            </Link>
          </p>

        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          © 2026 EventSphere. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Register;
