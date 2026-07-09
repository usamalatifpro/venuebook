import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { VenueCard } from "@/components/VenueCard";
import { db } from "@/lib/db";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VenueBook | Hospitality Booking Platform",
  description:
    "A demo hospitality booking platform built with TypeScript, Node.js, and Next.js.",
};

async function getVenues() {
  return db.venue.findMany({
    orderBy: { rating: "desc" },
    include: {
      _count: { select: { bookings: true } },
    },
  });
}

export default async function Home() {
  const venues = await getVenues();

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-teal-700 via-teal-600 to-slate-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-100">
              Hospitality technology demo
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
              Book restaurants, hotels, and bars with real-time availability
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-teal-50/90">
              VenueBook is a full-stack booking platform for UK hospitality teams —
              built with TypeScript, Node.js API routes, and Next.js App Router.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Featured venues</h2>
              <p className="mt-2 text-slate-600">
                Browse properties, check live capacity, and confirm reservations instantly.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-500">{venues.length} venues</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {venues.map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
