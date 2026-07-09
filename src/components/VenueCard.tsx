import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, Users } from "lucide-react";
import type { Venue, VenueType } from "@/generated/prisma/client";

const typeStyles: Record<VenueType, string> = {
  RESTAURANT: "bg-amber-100 text-amber-800",
  HOTEL: "bg-sky-100 text-sky-800",
  BAR: "bg-violet-100 text-violet-800",
};

type VenueCardProps = {
  venue: Venue & { _count?: { bookings: number } };
};

export function VenueCard({ venue }: VenueCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={venue.imageUrl}
          alt={venue.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${typeStyles[venue.type]}`}
        >
          {venue.type}
        </span>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{venue.name}</h3>
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              {venue.location}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {venue.rating.toFixed(1)}
          </div>
        </div>

        <p className="line-clamp-2 text-sm leading-6 text-slate-600">
          {venue.description}
        </p>

        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-teal-700">{venue.priceLabel}</span>
          <span className="flex items-center gap-1 text-slate-500">
            <Users className="h-4 w-4" />
            Cap. {venue.capacity}
          </span>
        </div>

        <Link
          href={`/venues/${venue.id}`}
          className="inline-flex w-full items-center justify-center rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          View & book
        </Link>
      </div>
    </article>
  );
}
