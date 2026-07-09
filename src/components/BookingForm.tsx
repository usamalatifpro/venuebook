"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { addDays, format } from "date-fns";
import { CheckCircle2, Loader2, LogIn, XCircle } from "lucide-react";
import type { Venue } from "@/generated/prisma/client";

type AvailabilityState = {
  available: boolean;
  remainingCapacity: number;
  message: string;
} | null;

type BookingFormProps = {
  venue: Venue;
};

const restaurantSlots = ["12:00", "13:30", "18:00", "19:30", "21:00"];

export function BookingForm({ venue }: BookingFormProps) {
  const { data: session, status } = useSession();
  const defaultDate = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [timeSlot, setTimeSlot] = useState(
    venue.type === "HOTEL" ? "" : restaurantSlots[2]
  );
  const [partySize, setPartySize] = useState(2);
  const [specialRequests, setSpecialRequests] = useState("");
  const [availability, setAvailability] = useState<AvailabilityState>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const minDate = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);

  useEffect(() => {
    if (session?.user) {
      setGuestName(session.user.name ?? "");
      setGuestEmail(session.user.email ?? "");
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Sign in to book</h2>
        <p className="text-sm leading-6 text-slate-600">
          Create a free account or sign in to check availability and confirm your reservation
          at {venue.name}.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/login?callbackUrl=/venues/${venue.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <LogIn className="h-4 w-4" />
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  async function handleCheckAvailability() {
    setChecking(true);
    setError(null);
    setSuccess(null);

    const params = new URLSearchParams({
      venueId: venue.id,
      date,
      partySize: String(partySize),
    });

    if (venue.type !== "HOTEL" && timeSlot) {
      params.set("timeSlot", timeSlot);
    }

    const response = await fetch(`/api/availability?${params.toString()}`);
    const data = await response.json();
    setAvailability(data);
    setChecking(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        venueId: venue.id,
        guestName,
        guestEmail,
        date,
        timeSlot: venue.type === "HOTEL" ? undefined : timeSlot,
        partySize,
        specialRequests: specialRequests || undefined,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error ?? "Unable to create booking");
      setAvailability(data.availability ?? null);
      setSubmitting(false);
      return;
    }

    setSuccess(
      `Booking confirmed for ${data.booking.guestName} at ${data.booking.venue.name}.`
    );
    setSpecialRequests("");
    setAvailability(null);
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Make a booking</h2>
        <p className="mt-1 text-sm text-slate-500">
          Signed in as {session.user.email}. Availability is checked before confirmation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Guest name</span>
          <input
            required
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
            placeholder="Alex Morgan"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Email</span>
          <input
            required
            type="email"
            value={guestEmail}
            onChange={(event) => setGuestEmail(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
            placeholder="alex@example.com"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Date</span>
          <input
            required
            type="date"
            min={minDate}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
          />
        </label>

        {venue.type !== "HOTEL" && (
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-slate-700">Time slot</span>
            <select
              value={timeSlot}
              onChange={(event) => setTimeSlot(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
            >
              {restaurantSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block text-sm sm:col-span-2">
          <span className="mb-1.5 block font-medium text-slate-700">
            {venue.type === "HOTEL" ? "Guests" : "Party size"}
          </span>
          <input
            required
            type="number"
            min={1}
            max={venue.capacity}
            value={partySize}
            onChange={(event) => setPartySize(Number(event.target.value))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
          />
        </label>

        <label className="block text-sm sm:col-span-2">
          <span className="mb-1.5 block font-medium text-slate-700">
            Special requests
          </span>
          <textarea
            value={specialRequests}
            onChange={(event) => setSpecialRequests(event.target.value)}
            rows={3}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-teal-500 focus:ring-2"
            placeholder="Allergies, accessibility needs, celebration notes..."
          />
        </label>
      </div>

      {availability && (
        <div
          className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
            availability.available
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-800"
          }`}
        >
          {availability.available ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <p>{availability.message}</p>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleCheckAvailability}
          disabled={checking}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {checking && <Loader2 className="h-4 w-4 animate-spin" />}
          Check availability
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Confirm booking
        </button>
      </div>
    </form>
  );
}
