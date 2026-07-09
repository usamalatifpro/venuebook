import { NextRequest, NextResponse } from "next/server";
import { checkAvailability } from "@/lib/availability";
import { availabilityQuerySchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    venueId: searchParams.get("venueId"),
    date: searchParams.get("date"),
    timeSlot: searchParams.get("timeSlot") ?? undefined,
    partySize: searchParams.get("partySize") ?? "1",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await checkAvailability(
    parsed.data.venueId,
    parsed.data.date,
    parsed.data.partySize,
    parsed.data.timeSlot
  );

  return NextResponse.json(result);
}
