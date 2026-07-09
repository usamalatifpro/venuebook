import { z } from "zod";

export const createBookingSchema = z.object({
  venueId: z.string().min(1, "Venue is required"),
  guestName: z.string().min(2, "Name must be at least 2 characters"),
  guestEmail: z.string().email("Valid email is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  timeSlot: z.string().optional(),
  partySize: z.coerce.number().int().min(1).max(50),
  specialRequests: z.string().max(500).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const availabilityQuerySchema = z.object({
  venueId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().optional(),
  partySize: z.coerce.number().int().min(1).max(50).default(1),
});
