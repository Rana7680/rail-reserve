import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";
const CATEGORIES = ["Payment", "Berth / Seat", "Train", "Booking", "Other"];

export default function CustomerCare({ user }) {
  const [tickets, setTickets] = useState([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadTickets = async () => {
    try {
      const response = await fetch(`${API_URL}/support`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load requests.");
      setTickets(data.tickets || []);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    if (user) loadTickets();
  }, [user]);

  const submitTicket = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/support`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ category, subject, message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to submit request.");
      setSubject("");
      setMessage("");
      setNotice("Your request was sent to customer care.");
      await loadTickets();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12">
        <section className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow">
          <h1 className="text-3xl font-bold">Customer Care</h1>
          <p className="mt-3 text-slate-600">
            Sign in to report payment, berth, train, booking, or other issues and track replies.
          </p>
          <Link
            to="/login"
            state={{ from: "/support" }}
            className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white"
          >
            Sign in to contact us
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="h-fit rounded-2xl bg-white p-6 shadow">
          <h1 className="text-3xl font-bold">Customer Care</h1>
          <p className="mt-2 text-slate-600">
            Tell us about payment, berth/seat, train, booking, or other issues.
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-red-800">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-4 rounded-lg bg-green-100 p-3 text-green-800">
              {notice}
            </p>
          )}

          <form onSubmit={submitTicket} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold">
              Issue type
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1 w-full rounded-lg border p-3"
              >
                {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Subject
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                maxLength={120}
                className="mt-1 w-full rounded-lg border p-3"
              />
            </label>
            <label className="block text-sm font-semibold">
              Details
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                maxLength={3000}
                rows={5}
                className="mt-1 w-full rounded-lg border p-3"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send to customer care"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow">
          <h2 className="text-2xl font-bold">Your requests</h2>
          <div className="mt-4 space-y-4">
            {tickets.map((ticket) => (
              <article key={ticket._id} className="rounded-xl border p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-bold">{ticket.subject}</h3>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-800">
                    {ticket.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {ticket.category} · {new Date(ticket.createdAt).toLocaleString()}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-slate-700">{ticket.message}</p>
                {ticket.adminResponse && (
                  <div className="mt-4 rounded-lg bg-green-50 p-3">
                    <p className="text-sm font-bold text-green-900">Customer care response</p>
                    <p className="mt-1 whitespace-pre-wrap text-green-900">
                      {ticket.adminResponse}
                    </p>
                  </div>
                )}
              </article>
            ))}
            {tickets.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-4 text-slate-600">
                You have not submitted any requests yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
