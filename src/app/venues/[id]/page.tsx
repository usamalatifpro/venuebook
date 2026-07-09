import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Star, Users } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";
import { Header } from "@/components/Header";
import { db } from "@/lib/db";

type VenuePageProps = {
  params: Promise<{ id: string }>;
};

export default async function VenuePage({ params }: VenuePageProps) {
  const { id } = await params;

  const venue = await db.venue.findUnique({
    where: { id },
  });

  if (!venue) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to venues
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-72">
              <Image
                src={venue.imageUrl}
                alt={venue.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
            </div>

            <div className="space-y-4 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
                    {venue.type}
                  </p>
                  <h1 className="mt-1 text-3xl font-bold text-slate-900">{venue.name}</h1>
                  <p className="mt-2 flex items-center gap-1 text-slate-500">
                    <MapPin className="h-4 w-4" />
                    {venue.location}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-100 px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1 text-lg font-semibold text-slate-900">
                    <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                    {venue.rating.toFixed(1)}
                  </div>
                  <p className="text-xs text-slate-500">Guest rating</p>
                </div>
              </div>

              <p className="text-base leading-7 text-slate-600">{venue.description}</p>

              <div className="flex flex-wrap gap-3 text-sm">
                <span className="rounded-full bg-teal-50 px-3 py-1.5 font-medium text-teal-800">
                  {venue.priceLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                  <Users className="h-4 w-4" />
                  Capacity {venue.capacity}
                </span>
              </div>
            </div>
          </section>

          <BookingForm venue={venue} />
        </div>
      </main>
    </div>
  );
}
