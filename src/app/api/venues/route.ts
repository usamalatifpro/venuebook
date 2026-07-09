import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const venues = await db.venue.findMany({
    orderBy: { rating: "desc" },
    include: {
      _count: { select: { bookings: true } },
    },
  });

  return NextResponse.json({ venues });
}
