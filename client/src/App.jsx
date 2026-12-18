import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";

import {
  TrainFront,
  Search,
  ArrowLeftRight,
  CalendarDays,
  MapPin,
  ShieldCheck,
  Clock,
  Ticket,
  Menu,
  LogOut,
  User,
  X,
} from "lucide-react";
import TrainIntro from "./components/TrainIntro";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerCare from "./pages/CustomerCare";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

const API_URL = "http://localhost:5000/api";
const PAYMENT_METHODS = [
  "UPI",
  "Credit / Debit Card",
  "Net Banking",
  "Pay at Station",
];
const COACH_CLASSES = [
  { value: "General", label: "General (GEN)" },
  { value: "Sleeper", label: "Sleeper (SL)" },
  { value: "AC First Tier", label: "AC First Tier (1A)" },
  { value: "AC 2 Tier", label: "AC 2 Tier (2A)" },
  { value: "AC 3 Tier", label: "AC 3 Tier (3A)" },
];
const createPassenger = (name = "") => ({
  id: `${Date.now()}-${Math.random()}`,
  name,
  age: "",
  gender: "",
});

// Get saved user information
function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

// Navigation bar
function Navbar({ user, setUser }) {
  const [mobileMenu, setMobileMenu] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMobileMenu(false);
  };

  return (
    <nav className="relative z-20 flex items-center justify-between bg-white px-6 py-5 shadow-md md:px-16">
      <Link
        to="/"
        className="flex items-center gap-2 text-2xl font-extrabold text-blue-800"
      >
        <TrainFront size={32} />
        RailReserve
      </Link>

      <div className="hidden items-center gap-7 font-semibold md:flex">
        <Link to="/" className="transition hover:text-blue-700">
          Home
        </Link>
        <Link to="/support" className="transition hover:text-blue-700">
          Customer Care
        </Link>

        {user ? (
          <>
            <Link to="/bookings" className="hover:text-blue-700">
              My Bookings
            </Link>

            {user.role === "admin" && (
              <Link to="/admin" className="hover:text-blue-700">
                Admin
              </Link>
            )}

            <span className="text-blue-800">
              Welcome, {user.name || "User"}
            </span>

            <button
              onClick={logout}
              className="flex items-center gap-2 text-red-600 hover:text-red-800"
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-blue-700">
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-blue-700 px-5 py-3 text-white transition hover:bg-blue-800"
            >
              Register
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setMobileMenu(!mobileMenu)}
        className="text-blue-800 md:hidden"
        aria-label="Toggle navigation"
      >
        {mobileMenu ? <X size={28} /> : <Menu size={28} />}
      </button>

      {mobileMenu && (
        <div className="absolute left-0 top-full flex w-full flex-col gap-4 bg-white p-6 shadow-lg md:hidden">
          <Link to="/" onClick={() => setMobileMenu(false)}>
            Home
          </Link>
          <Link to="/support" onClick={() => setMobileMenu(false)}>
            Customer Care
          </Link>

          {user ? (
            <>
              <Link to="/bookings" onClick={() => setMobileMenu(false)}>
                My Bookings
              </Link>

              {user.role === "admin" && (
                <Link to="/admin" onClick={() => setMobileMenu(false)}>
                  Admin
                </Link>
              )}

              <p className="font-semibold text-blue-800">
                Welcome, {user.name}
              </p>

              <button
                onClick={logout}
                className="flex items-center gap-2 text-left text-red-600"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileMenu(false)}>
                Login
              </Link>

              <Link to="/register" onClick={() => setMobileMenu(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

// Home page
function Home() {
  const navigate = useNavigate();

  const [from, setFrom] = useState("Vijayawada");
  const [to, setTo] = useState("Chennai");
  const [date, setDate] = useState("2026-12-25");

  const today = new Date().toLocaleDateString("en-CA");

  const swapStations = () => {
    setFrom(to);
    setTo(from);
  };

  const searchTrains = () => {
    if (!from.trim() || !to.trim() || !date) {
      alert("Please enter all journey details.");
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      alert("Departure and destination cannot be the same.");
      return;
    }

    if (date < today) {
      alert("Please select today or a future journey date.");
      return;
    }

    const query = new URLSearchParams({
      source: from.trim(),
      destination: to.trim(),
      travelDate: date,
    });

    navigate(`/trains?${query.toString()}`);
  };

  return (
    <>
      <section
        style={{
          background:
            "linear-gradient(to right, #172554, #1e40af, #4338ca)",
        }}
        className="min-h-137.5  text-white md:px-16"
      >
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold tracking-widest text-blue-200">
            YOUR JOURNEY, OUR PRIORITY
          </p>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-white md:text-6xl">
            Book Your Train Tickets With Confidence.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-100">
            Discover routes, compare journeys and manage your train bookings
            in one convenient place.
          </p>

          <div className="mt-12 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl md:p-9">
            <h2 className="mb-6 text-2xl font-bold">
              Find Your Train
            </h2>

            <div className="grid gap-5 md:grid-cols-4">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 font-semibold">
                  <MapPin size={18} />
                  From
                </span>

                <input
                  type="text"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Departure station"
                  className="w-full rounded-xl border border-slate-300 p-4 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <div className="relative">
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 font-semibold">
                    <MapPin size={18} />
                    To
                  </span>

                  <input
                    type="text"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="Destination station"
                    className="w-full rounded-xl border border-slate-300 p-4 pr-12 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <button
                  type="button"
                  onClick={swapStations}
                  title="Swap stations"
                  className="absolute right-3 top-10 rounded-full bg-blue-100 p-2 text-blue-700 transition hover:bg-blue-200"
                >
                  <ArrowLeftRight size={18} />
                </button>
              </div>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 font-semibold">
                  <CalendarDays size={18} />
                  Journey Date
                </span>

                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-4 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={searchTrains}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 p-4 font-bold text-white transition hover:bg-orange-600"
                >
                  <Search size={20} />
                  Search Trains
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 md:grid-cols-3">
        <FeatureCard
          icon={<Ticket size={30} />}
          title="Easy Booking"
          description="Book and manage your train tickets conveniently."
        />

        <FeatureCard
          icon={<ShieldCheck size={30} />}
          title="Secure Platform"
          description="Authentication and protected booking management."
        />

        <FeatureCard
          icon={<Clock size={30} />}
          title="Quick Search"
          description="Find available trains using your journey details."
        />
      </section>
    </>
  );
}

// Reusable feature card
function FeatureCard({ icon, title, description }) {
  return (
    <div className="rounded-2xl bg-white p-8 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mb-5 text-blue-700">{icon}</div>
      <h3 className="mb-3 text-xl font-bold">{title}</h3>
      <p className="leading-relaxed text-slate-600">{description}</p>
    </div>
  );
}

// Train search results
function TrainResults({ user }) {
  const [params] = useSearchParams();

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [passengers, setPassengers] = useState(() => [createPassenger()]);
  const [coachClass, setCoachClass] = useState("Sleeper");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const navigate = useNavigate();

  const source = params.get("source") || "";
  const destination = params.get("destination") || "";
  const travelDate = params.get("travelDate") || "";
  const returnTo = `/trains?${params.toString()}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    const fetchTrains = async () => {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          source,
          destination,
          travelDate,
        });

        const response = await fetch(
          `${API_URL}/trains/search?${query.toString()}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to search trains.");
        }

        if (active) {
          setTrains(Array.isArray(data) ? data : data.trains || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.name === "AbortError"
              ? "Train search timed out. Please try again in a moment."
              : err.message || "Could not connect to the server."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (source && destination && travelDate) {
      fetchTrains();
    } else {
      setError("Please provide valid journey details.");
      setLoading(false);
    }

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [source, destination, travelDate]);

  const openBookingForm = (train) => {
    setSelectedTrain(train);
    setPassengers([createPassenger(user?.name || "")]);
    setCoachClass("Sleeper");
    setPaymentMethod(PAYMENT_METHODS[0]);
    setBookingError("");
    setBookingSuccess(null);
  };

  const submitBooking = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { state: { from: returnTo } });
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");

      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          trainId: selectedTrain._id,
          passengers: passengers.map((passenger) => ({
            name: passenger.name.trim(),
            age: Number(passenger.age),
            gender: passenger.gender,
          })),
          coachClass,
          paymentMethod,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to book this train.");
      }

      if (!data.booking?.bookingReference || !Array.isArray(data.booking.seatAllocations)) {
        throw new Error("The server did not return the booking reference and seat allocation.");
      }

      setTrains((currentTrains) =>
        currentTrains.map((train) =>
          train._id === selectedTrain._id
            ? {
                ...train,
                availableSeats: train.availableSeats - passengers.length,
              }
            : train
        )
      );
      setBookingSuccess({
        bookingReference: data.booking.bookingReference,
        seatAllocations: data.booking.seatAllocations,
        passengers: data.booking.passengers,
        coachClass: data.booking.coachClass,
        paymentMethod: data.booking.paymentMethod,
      });
    } catch (err) {
      setBookingError(err.message || "Unable to complete this booking.");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="font-semibold text-blue-700">
          ← Back to Home
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          Available Trains
        </h1>

        <p className="mt-2 text-slate-600">
          {source} → {destination} | {travelDate}
        </p>

        {loading && (
          <p className="mt-8 text-blue-700">
            Searching trains...
          </p>
        )}

        {error && (
          <div className="mt-8 rounded-xl bg-red-100 p-5 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && trains.length === 0 && (
          <div className="mt-8 rounded-xl bg-white p-8 shadow">
            No trains found for this route and date. Try another date or
            route.
          </div>
        )}

        <div className="mt-8 space-y-5">
          {trains.map((train) => (
            <div
              key={train._id}
              className="rounded-2xl bg-white p-6 shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {train.trainName}
                  </h2>

                  <p className="text-sm text-slate-500">
                    Train No: {train.trainNumber}
                  </p>
                </div>

                <p className="text-xl font-bold text-green-700">
                  ₹{train.fare}
                </p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="font-semibold">{train.source}</p>
                  <p className="text-slate-500">
                    {train.departureTime}
                  </p>
                </div>

                <div>
                  <p className="font-semibold">{train.destination}</p>
                  <p className="text-slate-500">
                    {train.arrivalTime}
                  </p>
                </div>

                <div>
                  <p className="font-semibold">
                    {train.availableSeats} seats available
                  </p>
                  <p className="text-sm text-slate-500">
                    Demo database availability
                  </p>
                </div>
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={() => openBookingForm(train)}
                  disabled={train.availableSeats < 1}
                  className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {train.availableSeats > 0 ? "Book Ticket" : "Sold Out"}
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: returnTo }}
                  className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
                >
                  Login to Book
                </Link>
              )}
            </div>
          ))}
        </div>

        {selectedTrain && (
          <div
            className="fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 sm:items-center"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !bookingLoading) {
                setSelectedTrain(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="booking-title" className="text-2xl font-bold">
                    Book {selectedTrain.trainName}
                  </h2>
                  <p className="mt-1 text-slate-600">
                    {selectedTrain.source} to {selectedTrain.destination} · ₹
                    {selectedTrain.fare} per seat
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTrain(null)}
                  disabled={bookingLoading}
                  aria-label="Close booking form"
                  className="rounded-lg px-3 py-1 text-2xl text-slate-500 hover:bg-slate-100"
                >
                  ×
                </button>
              </div>

              {bookingSuccess ? (
                <div className="mt-5">
                  <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
                    Booking confirmed. Reference:{" "}
                    <strong>{bookingSuccess.bookingReference}</strong>
                  </p>
                  <div className="mt-3 rounded-lg bg-slate-50 p-4">
                    <h3 className="font-semibold">Passengers and allocated seats</h3>
                    <ul className="mt-2 space-y-1">
                      {bookingSuccess.passengers.map((passenger, index) => {
                        const seat =
                          passenger.seatAllocation ||
                          bookingSuccess.seatAllocations[index];
                        return (
                          <li key={`${passenger.name}-${index}`}>
                            {passenger.name}: Coach {seat.coach},{" "}
                            {seat.berthType === "Seat" ? "seat" : "berth"}{" "}
                            {seat.berthNumber} ({seat.berthType})
                          </li>
                        );
                      })}
                    </ul>
                    <p className="mt-2 text-sm text-slate-600">
                      Coach class: {bookingSuccess.coachClass || "Sleeper"}
                    </p>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    Payment method: {bookingSuccess.paymentMethod}. Demo checkout
                    only; no payment was processed.
                  </p>
                  <Link
                    to="/bookings"
                    onClick={() => setSelectedTrain(null)}
                    className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                  >
                    View My Bookings
                  </Link>
                </div>
              ) : (
                <form onSubmit={submitBooking} className="mt-5 space-y-4">
                  <label className="block text-sm font-semibold">
                    Coach class
                    <select
                      value={coachClass}
                      onChange={(event) => setCoachClass(event.target.value)}
                      required
                      className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                    >
                      {COACH_CLASSES.map((coach) => (
                        <option key={coach.value} value={coach.value}>
                          {coach.label}
                        </option>
                      ))}
                    </select>
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      Demo booking uses the train's listed fare for every class.
                    </span>
                  </label>

                  {passengers.map((passenger, index) => (
                    <fieldset
                      key={passenger.id}
                      className="space-y-3 rounded-xl border border-slate-200 p-4"
                    >
                      <legend className="font-semibold">
                        Passenger {index + 1}
                      </legend>
                      {passengers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPassengers((current) =>
                              current.filter((entry) => entry.id !== passenger.id)
                            )
                          }
                          className="text-sm font-semibold text-red-600 hover:text-red-800"
                        >
                          Remove passenger
                        </button>
                      )}
                      <label className="block text-sm font-semibold">
                        Full name
                        <input
                          value={passenger.name}
                          onChange={(event) =>
                            setPassengers((current) =>
                              current.map((entry) =>
                                entry.id === passenger.id
                                  ? { ...entry, name: event.target.value }
                                  : entry
                              )
                            )
                          }
                          required
                          maxLength={100}
                          className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                        />
                      </label>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-semibold">
                          Age
                          <input
                            type="number"
                            min="1"
                            max="120"
                            value={passenger.age}
                            onChange={(event) =>
                              setPassengers((current) =>
                                current.map((entry) =>
                                  entry.id === passenger.id
                                    ? { ...entry, age: event.target.value }
                                    : entry
                                )
                              )
                            }
                            required
                            className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                          />
                        </label>
                        <label className="block text-sm font-semibold">
                          Gender
                          <select
                            value={passenger.gender}
                            onChange={(event) =>
                              setPassengers((current) =>
                                current.map((entry) =>
                                  entry.id === passenger.id
                                    ? { ...entry, gender: event.target.value }
                                    : entry
                                )
                              )
                            }
                            required
                            className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                          >
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </label>
                      </div>
                    </fieldset>
                  ))}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={
                        passengers.length >= 4 ||
                        passengers.length >= selectedTrain.availableSeats
                      }
                      onClick={() =>
                        setPassengers((current) => [...current, createPassenger()])
                      }
                      className="rounded-lg border border-blue-700 px-4 py-2 font-semibold text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Add passenger ({passengers.length}/4)
                    </button>
                    <p className="text-sm font-semibold text-slate-700">
                      Total: ₹{selectedTrain.fare * passengers.length}
                    </p>
                  </div>

                  <fieldset>
                    <legend className="text-sm font-semibold">
                      Payment method
                    </legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {PAYMENT_METHODS.map((method) => (
                        <label
                          key={method}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 p-3 text-sm hover:border-blue-500"
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method}
                            checked={paymentMethod === method}
                            onChange={() => setPaymentMethod(method)}
                            required
                          />
                          {method}
                        </label>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Demo checkout: no money is charged and no card or banking
                      details are collected.
                    </p>
                  </fieldset>

                  {bookingError && (
                    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full rounded-lg bg-blue-700 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    {bookingLoading ? "Booking..." : "Confirm Booking"}
                  </button>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

// Login page
function Login({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token || !data.user) {
        throw new Error("The server did not return valid login details.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);
      navigate(
        data.user.role === "admin" ? "/admin" : location.state?.from || "/"
      );
    } catch (err) {
      setMessage(err.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Login to your RailReserve account"
    >
      <form onSubmit={handleLogin} className="space-y-5">
        <input
          type="email"
          required
          placeholder="Email address"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          required
          placeholder="Password"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {message && (
          <p className="rounded-lg bg-red-100 p-3 text-red-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-700 p-4 font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-right">
          <Link to="/forgot-password" className="font-semibold text-blue-700">
            Forgot password?
          </Link>
        </p>

        <p className="text-center text-slate-600">
          New user?{" "}
          <Link to="/register" className="font-semibold text-blue-700">
            Register
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

// Registration page
function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      alert("Registration successful. Please log in.");
      navigate("/login");
    } catch (err) {
      setMessage(err.message || "Unable to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Register with RailReserve"
    >
      <form onSubmit={handleRegister} className="space-y-5">
        <input
          type="text"
          required
          placeholder="Full name"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          required
          placeholder="Email address"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="tel"
          placeholder="Phone number"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="password"
          required
          minLength={6}
          placeholder="Password (minimum 6 characters)"
          className="w-full rounded-xl border p-4 outline-none focus:border-blue-600"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {message && (
          <p className="rounded-lg bg-red-100 p-3 text-red-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-700 p-4 font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-slate-600">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-blue-700">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

// Shared authentication layout
function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Link to="/" className="text-sm font-semibold text-blue-700">
          ← Home
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-slate-900">
          {title}
        </h1>

        <p className="mb-8 mt-2 text-slate-500">{subtitle}</p>

        {children}
      </div>
    </main>
  );
}

// My bookings page
function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("Loading bookings...");
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please log in to view your bookings.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/bookings/my-bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      setBookings(
        Array.isArray(data) ? data : data.bookings || []
      );
    } catch (err) {
      setMessage(err.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed.");
      }

      alert("Booking cancelled successfully.");
      await loadBookings();
    } catch (err) {
      alert(err.message || "Unable to cancel booking.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-slate-900">
          My Bookings
        </h1>

        {loading && (
          <p className="mt-6 text-blue-700">Loading bookings...</p>
        )}

        {message && (
          <p className="mt-6 rounded-lg bg-blue-50 p-4 text-blue-800">
            {message}
          </p>
        )}

        {!loading && !message && bookings.length === 0 && (
          <div className="mt-8 rounded-xl bg-white p-8 shadow">
            You have no bookings yet.
          </div>
        )}

        <div className="mt-8 space-y-5">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="rounded-xl bg-white p-6 shadow-md"
            >
              <h2 className="text-xl font-bold">
                {booking.train?.trainName || "Train"}
              </h2>

              {booking.passengers?.length ? (
                <div className="mt-2">
                  <p className="font-semibold text-slate-700">Passengers</p>
                  <ul className="mt-1 space-y-1 text-slate-600">
                    {booking.passengers.map((passenger, index) => {
                      const seat =
                        passenger.seatAllocation ||
                        booking.seatAllocations?.[index];
                      return (
                        <li key={`${booking._id}-${index}`}>
                          {passenger.name}, age {passenger.age}
                          {seat
                            ? ` · Coach ${seat.coach}, ${
                                seat.berthType === "Seat" ? "seat" : "berth"
                              } ${seat.berthNumber} (${seat.berthType})`
                            : ""}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="mt-2 text-slate-600">
                  Passenger: {booking.passengerName}
                </p>
              )}

              <p className="text-slate-600">
                Coach class: {booking.coachClass || "Sleeper"}
              </p>

              <p className="text-slate-600">
                Seats: {booking.seatsBooked}
              </p>

              <p className="text-slate-600">
                Booking reference: {booking.bookingReference || "Not available"}
              </p>

              {!booking.passengers?.length && booking.seatAllocations?.length > 0 && (
                <p className="text-slate-600">
                  Coach and berth:{" "}
                  {booking.seatAllocations
                    .map(
                      (seat) =>
                        `${seat.coach}-${seat.berthNumber} (${seat.berthType})`
                    )
                    .join(", ")}
                </p>
              )}

              <p className="text-slate-600">
                Payment: {booking.paymentMethod || "Not recorded"} (
                {booking.paymentStatus || "Pending"})
              </p>

              <p className="text-slate-600">
                Total Fare: ₹{booking.totalFare}
              </p>

              <p className="mt-2 font-semibold">
                Status:{" "}
                <span
                  className={
                    booking.bookingStatus === "Confirmed"
                      ? "text-green-700"
                      : "text-red-600"
                  }
                >
                  {booking.bookingStatus}
                </span>
              </p>

              {booking.bookingStatus === "Confirmed" && (
                <button
                  type="button"
                  onClick={() => cancelBooking(booking._id)}
                  className="mt-4 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

// Main application
export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [showTrainIntro, setShowTrainIntro] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (!showTrainIntro) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setShowTrainIntro(false);
    }, 2400);

    return () => window.clearTimeout(timeoutId);
  }, [showTrainIntro]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50">
        {showTrainIntro && (
          <TrainIntro onSkip={() => setShowTrainIntro(false)} />
        )}
        <Navbar user={user} setUser={setUser} />

        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/trains" element={<TrainResults user={user} />} />

          <Route
            path="/login"
            element={<Login setUser={setUser} />}
          />

          <Route path="/register" element={<Register />} />

          <Route path="/bookings" element={<MyBookings />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/support" element={<CustomerCare user={user} />} />

          <Route path="/admin" element={<AdminDashboard user={user} />} />

          <Route
            path="*"
            element={
              <main className="p-10 text-center">
                <h1 className="text-3xl font-bold">
                  404 - Page Not Found
                </h1>

                <Link
                  to="/"
                  className="mt-5 inline-block text-blue-700"
                >
                  Return Home
                </Link>
              </main>
            }
          />
        </Routes>

        <footer className="bg-slate-950 px-6 py-8 text-center text-slate-300">
          © 2026 RailReserve. Train Ticket Booking & Management Portal.
        </footer>
      </div>
    </BrowserRouter>
  );
}