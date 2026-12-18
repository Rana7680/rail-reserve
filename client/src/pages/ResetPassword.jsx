import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to reset password.");
      setMessage(data.message);
      setComplete(true);
    } catch (requestError) {
      setError(requestError.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-slate-900">Set a new password</h1>
        <p className="mt-2 text-slate-600">
          Choose a password with at least 8 characters. Reset links expire after 30 minutes.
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
        {!token ? (
          <p className="mt-5 text-red-700">This reset link is missing its token.</p>
        ) : complete ? (
          <Link to="/login" className="mt-5 inline-block font-semibold text-blue-700 underline">
            Return to login
          </Link>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="New password"
              className="w-full rounded-xl border p-4"
            />
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border p-4"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-700 p-4 font-bold text-white disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
