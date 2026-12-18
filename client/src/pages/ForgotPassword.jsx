import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to request a reset link.");
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message || "Unable to request a reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Link to="/login" className="text-sm font-semibold text-blue-700">
          ← Back to login
        </Link>
        <h1 className="mt-6 text-3xl font-bold text-slate-900">Forgot password?</h1>
        <p className="mt-2 text-slate-600">
          Enter your account email and we’ll send a time-limited reset link if it matches an account.
        </p>
        {message && (
          <p role="status" className="mt-5 rounded-lg bg-green-100 p-3 text-green-800">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-100 p-3 text-red-800">
            {error}
          </p>
        )}
        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold">
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border p-4"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-700 p-4 font-bold text-white disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      </section>
    </main>
  );
}
