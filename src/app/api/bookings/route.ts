import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkAvailability } from "@/lib/availability";
import { db } from "@/lib/db";
import { createBookingSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await db.booking.findMany({
    include: { venue: true, user: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ bookings });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  

  if (!session?.user) {
    return NextResponse.json(
      { error: "Please sign in to make a booking" },
      { status: 401 }
    );
  }

  const body = await request.json();
  const parsed = createBookingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { venueId, guestName, guestEmail, date, timeSlot, partySize, specialRequests } =
    parsed.data;

  const availability = await checkAvailability(
    venueId,
    date,
    partySize,
    timeSlot
  );

  if (!availability.available) {
    return NextResponse.json(
      { error: availability.message, availability },
      { status: 409 }
    );
  }

  const booking = await db.booking.create({
    data: {
      venueId,
      userId: session.user.id,
      guestName,
      guestEmail,
      date: new Date(`${date}T00:00:00.000Z`),
      timeSlot,
      partySize,
      specialRequests,
      status: "CONFIRMED",
    },
    include: { venue: true },
  });

  return NextResponse.json({ booking }, { status: 201 });
}
