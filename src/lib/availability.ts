import { VenueType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { startOfDay, endOfDay } from "date-fns";

export type AvailabilityResult = {
  available: boolean;
  remainingCapacity: number;
  message: string;
};

export async function checkAvailability(
  venueId: string,
  date: string,
  partySize: number,
  timeSlot?: string
): Promise<AvailabilityResult> {
  const venue = await db.venue.findUnique({ where: { id: venueId } });

  if (!venue) {
    return {
      available: false,
      remainingCapacity: 0,
      message: "Venue not found",
    };
  }

  const bookingDate = new Date(`${date}T00:00:00.000Z`);

  const existingBookings = await db.booking.findMany({
    where: {
      venueId,
      status: { not: "CANCELLED" },
      date: {
        gte: startOfDay(bookingDate),
        lte: endOfDay(bookingDate),
      },
      ...(timeSlot ? { timeSlot } : {}),
    },
  });

  if (venue.type === VenueType.HOTEL) {
    const isBooked = existingBookings.length > 0;
    return {
      available: !isBooked,
      remainingCapacity: isBooked ? 0 : 1,
      message: isBooked
        ? "This date is already reserved for the hotel."
        : "Room available for this date.",
    };
  }

  const usedCapacity = existingBookings.reduce(
    (sum, booking) => sum + booking.partySize,
    0
  );
  const remainingCapacity = Math.max(venue.capacity - usedCapacity, 0);
  const available = remainingCapacity >= partySize;

  return {
    available,
    remainingCapacity,
    message: available
      ? `${remainingCapacity} spots remaining for this slot.`
      : `Only ${remainingCapacity} spots left — not enough for your party size.`,
  };
}
