import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";
const PAGE_SIZE = 25;

const emptyTrain = () => ({
  trainNumber: "",
  trainName: "",
  source: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  availableSeats: 120,
  fare: "",
  travelDate: new Date().toISOString().slice(0, 10),
});

async function adminRequest(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Administrator request failed.");
  }
  return data;
}

function Pagination({ page, total, onPageChange }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm">
      <span>
        Page {page} of {pages} · {total} records
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border px-3 py-1 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border px-3 py-1 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboard({ user }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [overview, setOverview] = useState(null);
  const [trains, setTrains] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [trainSearch, setTrainSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [trainForm, setTrainForm] = useState(emptyTrain);
  const [editingTrainId, setEditingTrainId] = useState("");
  const [userEdits, setUserEdits] = useState({});
  const [ticketEdits, setTicketEdits] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    let active = true;
    setLoading(true);
    setError("");

    const loadData = async () => {
      try {
        if (activeTab === "Overview") {
          const data = await adminRequest("/admin/overview");
          if (active) setOverview(data.overview);
        } else if (activeTab === "Trains") {
          const query = new URLSearchParams({
            page: String(page),
            limit: String(PAGE_SIZE),
            search: submittedSearch,
          });
          const data = await adminRequest(`/admin/trains?${query}`);
          if (active) {
            setTrains(data.trains);
            setTotal(data.total);
          }
        } else if (activeTab === "Users") {
          const data = await adminRequest(
            `/admin/users?page=${page}&limit=${PAGE_SIZE}`
          );
          if (active) {
            setUsers(data.users);
            setUserEdits(
              Object.fromEntries(
                data.users.map((entry) => [
                  entry._id,
                  { role: entry.role, isActive: entry.isActive },
                ])
              )
            );
            setTotal(data.total);
          }
        } else if (activeTab === "Bookings") {
          const data = await adminRequest(
            `/admin/bookings?page=${page}&limit=${PAGE_SIZE}`
          );
          if (active) {
            setBookings(data.bookings);
            setTotal(data.total);
          }
        } else {
          const data = await adminRequest(
            `/admin/support?page=${page}&limit=${PAGE_SIZE}`
          );
          if (active) {
            setTickets(data.tickets);
            setTicketEdits(
              Object.fromEntries(
                data.tickets.map((ticket) => [
                  ticket._id,
                  {
                    status: ticket.status,
                    adminResponse: ticket.adminResponse || "",
                  },
                ])
              )
            );
            setTotal(data.total);
          }
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [activeTab, page, submittedSearch, refreshKey, user]);

  if (!user || user.role !== "admin") {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">Administrator access required</h1>
        <Link className="mt-4 inline-block text-blue-700 underline" to="/login">
          Sign in with an administrator account
        </Link>
      </main>
    );
  }

  const updateTrainField = (event) => {
    const { name, value } = event.target;
    setTrainForm((current) => ({ ...current, [name]: value }));
  };

  const saveTrain = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const path = editingTrainId
        ? `/admin/trains/${editingTrainId}`
        : "/admin/trains";
      await adminRequest(path, {
        method: editingTrainId ? "PUT" : "POST",
        body: JSON.stringify({
          ...trainForm,
          availableSeats: Number(trainForm.availableSeats),
          fare: Number(trainForm.fare),
        }),
      });
      setTrainForm(emptyTrain());
      setEditingTrainId("");
      setNotice(editingTrainId ? "Train updated." : "Train added.");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const editTrain = (train) => {
    setEditingTrainId(train._id);
    setTrainForm({
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      availableSeats: train.availableSeats,
      fare: train.fare,
      travelDate: new Date(train.travelDate).toISOString().slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveUser = async (targetUser) => {
    setError("");
    setNotice("");
    try {
      await adminRequest(`/admin/users/${targetUser._id}`, {
        method: "PATCH",
        body: JSON.stringify(userEdits[targetUser._id]),
      });
      setNotice(`Updated ${targetUser.email}.`);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm("Cancel this booking and release its seats?")) return;
    setError("");
    setNotice("");
    try {
      await adminRequest(`/admin/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      });
      setNotice("Booking cancelled and seats released.");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const saveTicket = async (ticket) => {
    setError("");
    setNotice("");
    try {
      await adminRequest(`/admin/support/${ticket._id}`, {
        method: "PATCH",
        body: JSON.stringify(ticketEdits[ticket._id]),
      });
      setNotice("Customer care request updated.");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const tabs = ["Overview", "Trains", "Users", "Bookings", "Customer Care"];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-blue-700">
              RailReserve administration
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome, {user.name}
            </h1>
          </div>
          <Link to="/" className="font-semibold text-blue-700 hover:underline">
            Back to booking site
          </Link>
        </div>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Admin sections">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
                setError("");
                setNotice("");
              }}
              className={`rounded-lg px-4 py-2 font-semibold ${
                activeTab === tab
                  ? "bg-blue-700 text-white"
                  : "bg-white text-slate-700 shadow-sm hover:bg-blue-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-100 p-4 text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-5 rounded-lg bg-green-100 p-4 text-green-800">
            {notice}
          </p>
        )}
        {loading && <p className="mt-5 text-blue-700">Loading {activeTab.toLowerCase()}…</p>}

        {activeTab === "Overview" && (
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(overview || {}).map(([label, count]) => (
              <article key={label} className="rounded-xl bg-white p-6 shadow">
                <p className="capitalize text-slate-500">{label.replace(/([A-Z])/g, " $1")}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{count}</p>
              </article>
            ))}
          </section>
        )}

        {activeTab === "Trains" && (
          <section className="mt-6 space-y-6">
            <form onSubmit={saveTrain} className="rounded-xl bg-white p-5 shadow">
              <h2 className="mb-4 text-xl font-bold">
                {editingTrainId ? "Update train" : "Add train"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ["trainNumber", "Train number"],
                  ["trainName", "Train name"],
                  ["source", "From"],
                  ["destination", "To"],
                  ["departureTime", "Departure time"],
                  ["arrivalTime", "Arrival time"],
                  ["availableSeats", "Available seats"],
                  ["fare", "Fare"],
                  ["travelDate", "Travel date"],
                ].map(([name, label]) => (
                  <label key={name} className="text-sm font-semibold text-slate-700">
                    {label}
                    <input
                      name={name}
                      type={
                        name === "travelDate"
                          ? "date"
                          : name === "departureTime" || name === "arrivalTime"
                            ? "time"
                            : name === "availableSeats" || name === "fare"
                              ? "number"
                              : "text"
                      }
                      min={name === "availableSeats" || name === "fare" ? "0" : undefined}
                      step={name === "fare" ? "0.01" : "1"}
                      required
                      value={trainForm[name]}
                      onChange={updateTrainField}
                      className="mt-1 w-full rounded-lg border p-2.5"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <button className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white">
                  {editingTrainId ? "Save changes" : "Add train"}
                </button>
                {editingTrainId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTrainId("");
                      setTrainForm(emptyTrain());
                    }}
                    className="rounded-lg border px-5 py-2.5 font-semibold"
                  >
                    Stop editing
                  </button>
                )}
              </div>
            </form>

            <div className="rounded-xl bg-white p-5 shadow">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setPage(1);
                  setSubmittedSearch(trainSearch);
                }}
                className="mb-4 flex flex-wrap gap-2"
              >
                <input
                  value={trainSearch}
                  onChange={(event) => setTrainSearch(event.target.value)}
                  placeholder="Search train number, name, or station"
                  className="min-w-60 flex-1 rounded-lg border p-2.5"
                />
                <button className="rounded-lg border px-4 py-2 font-semibold">
                  Search trains
                </button>
              </form>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="p-2">Train</th>
                      <th className="p-2">Route</th>
                      <th className="p-2">Date</th>
                      <th className="p-2">Departure</th>
                      <th className="p-2">Seats</th>
                      <th className="p-2">Fare</th>
                      <th className="p-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trains.map((train) => (
                      <tr key={train._id} className="border-b">
                        <td className="p-2">
                          {train.trainNumber} · {train.trainName}
                        </td>
                        <td className="p-2">{train.source} → {train.destination}</td>
                        <td className="p-2">{new Date(train.travelDate).toLocaleDateString()}</td>
                        <td className="p-2">{train.departureTime}</td>
                        <td className="p-2">{train.availableSeats}</td>
                        <td className="p-2">₹{train.fare}</td>
                        <td className="p-2">
                          <button
                            type="button"
                            onClick={() => editTrain(train)}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} total={total} onPageChange={setPage} />
            </div>
          </section>
        )}

        {activeTab === "Users" && (
          <section className="mt-6 rounded-xl bg-white p-5 shadow">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-2">User</th>
                    <th className="p-2">Phone</th>
                    <th className="p-2">Role</th>
                    <th className="p-2">Account</th>
                    <th className="p-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((entry) => (
                    <tr key={entry._id} className="border-b">
                      <td className="p-2">
                        <div className="font-semibold">{entry.name}</div>
                        <div className="text-slate-500">{entry.email}</div>
                      </td>
                      <td className="p-2">{entry.phone || "—"}</td>
                      <td className="p-2">
                        <select
                          value={userEdits[entry._id]?.role || entry.role}
                          onChange={(event) =>
                            setUserEdits((current) => ({
                              ...current,
                              [entry._id]: {
                                ...current[entry._id],
                                role: event.target.value,
                              },
                            }))
                          }
                          className="rounded border p-2"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="p-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={userEdits[entry._id]?.isActive ?? entry.isActive}
                            onChange={(event) =>
                              setUserEdits((current) => ({
                                ...current,
                                [entry._id]: {
                                  ...current[entry._id],
                                  isActive: event.target.checked,
                                },
                              }))
                            }
                          />
                          Active
                        </label>
                      </td>
                      <td className="p-2">
                        <button
                          type="button"
                          onClick={() => saveUser(entry)}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={total} onPageChange={setPage} />
          </section>
        )}

        {activeTab === "Bookings" && (
          <section className="mt-6 space-y-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="rounded-xl bg-white p-5 shadow">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="font-bold">
                      {booking.bookingReference || booking._id} · {booking.train?.trainName || "Train"}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {booking.user?.name} ({booking.user?.email}) · {booking.bookingStatus}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {booking.passengers?.length
                        ? booking.passengers.map((passenger) => passenger.name).join(", ")
                        : booking.passengerName}{" "}
                      · {booking.coachClass || "Sleeper"} ·{" "}
                      {booking.seatsBooked} seat(s) · ₹{booking.totalFare}
                    </p>
                  </div>
                  {booking.bookingStatus === "Confirmed" && (
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking._id)}
                      className="h-fit rounded-lg bg-red-600 px-4 py-2 font-semibold text-white"
                    >
                      Cancel booking
                    </button>
                  )}
                </div>
              </article>
            ))}
            <Pagination page={page} total={total} onPageChange={setPage} />
          </section>
        )}

        {activeTab === "Customer Care" && (
          <section className="mt-6 space-y-4">
            {tickets.map((ticket) => (
              <article key={ticket._id} className="rounded-xl bg-white p-5 shadow">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{ticket.subject}</h2>
                    <p className="text-sm text-slate-600">
                      {ticket.category} · {ticket.user?.name} ({ticket.user?.email})
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-slate-700">{ticket.message}</p>
                  </div>
                  <select
                    value={ticketEdits[ticket._id]?.status || ticket.status}
                    onChange={(event) =>
                      setTicketEdits((current) => ({
                        ...current,
                        [ticket._id]: {
                          ...current[ticket._id],
                          status: event.target.value,
                        },
                      }))
                    }
                    className="h-fit rounded border p-2"
                  >
                    {["Open", "In Progress", "Resolved", "Closed"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <label className="mt-4 block text-sm font-semibold">
                  Response to customer
                  <textarea
                    rows="3"
                    maxLength="3000"
                    value={ticketEdits[ticket._id]?.adminResponse || ""}
                    onChange={(event) =>
                      setTicketEdits((current) => ({
                        ...current,
                        [ticket._id]: {
                          ...current[ticket._id],
                          adminResponse: event.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border p-3 font-normal"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveTicket(ticket)}
                  className="mt-3 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white"
                >
                  Save response
                </button>
              </article>
            ))}
            {tickets.length === 0 && !loading && (
              <p className="rounded-xl bg-white p-6 text-slate-600 shadow">
                No customer care requests yet.
              </p>
            )}
            <Pagination page={page} total={total} onPageChange={setPage} />
          </section>
        )}
      </div>
    </main>
  );
}
