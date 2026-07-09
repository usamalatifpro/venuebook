import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  const venue = await db.venue.findUnique({
    where: { id },
    include: {
      bookings: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { date: "asc" },
        take: 10,
      },
    },
  });

  if (!venue) {
    return NextResponse.json({ error: "Venue not found" }, { status: 404 });
  }

  return NextResponse.json({ venue });
}
