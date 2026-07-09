import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, UserRole, VenueType } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

const venues = [
  {
    name: "The Crown & Anchor",
    type: VenueType.RESTAURANT,
    location: "London, UK",
    description:
      "Modern British dining in a restored Victorian pub. Seasonal menus, private dining rooms, and same-day table management for hospitality teams.",
    capacity: 48,
    rating: 4.8,
    imageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    priceLabel: "£45–£85 per guest",
  },
  {
    name: "Harbour View Hotel",
    type: VenueType.HOTEL,
    location: "Brighton, UK",
    description:
      "Boutique seaside hotel with 32 rooms, dynamic pricing, and integrated booking flows for front-of-house and operations staff.",
    capacity: 32,
    rating: 4.6,
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    priceLabel: "From £129/night",
  },
  {
    name: "Copper & Oak Bar",
    type: VenueType.BAR,
    location: "Manchester, UK",
    description:
      "Craft cocktail bar with live capacity tracking, reservation slots, and fast check-in for walk-ins and pre-booked groups.",
    capacity: 60,
    rating: 4.7,
    imageUrl:
      "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&q=80",
    priceLabel: "No cover charge",
  },
  {
    name: "The Garden Terrace",
    type: VenueType.RESTAURANT,
    location: "Edinburgh, UK",
    description:
      "Farm-to-table restaurant with outdoor seating, allergen-aware booking notes, and real-time table turnover analytics.",
    capacity: 36,
    rating: 4.9,
    imageUrl:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80",
    priceLabel: "£55 tasting menu",
  },
  {
    name: "Riverside Inn",
    type: VenueType.HOTEL,
    location: "Bath, UK",
    description:
      "Georgian riverside inn with event spaces, multi-night stays, and staff dashboards for occupancy and guest preferences.",
    capacity: 24,
    rating: 4.5,
    imageUrl:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    priceLabel: "From £159/night",
  },
  {
    name: "Skyline Rooftop",
    type: VenueType.BAR,
    location: "Birmingham, UK",
    description:
      "Rooftop lounge with sunset sessions, group bookings, and automated waitlist when peak-hour capacity is reached.",
    capacity: 80,
    rating: 4.4,
    imageUrl:
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80",
    priceLabel: "£20 minimum spend",
  },
];

const users = [
  {
    name: "Admin User",
    email: "admin@venuebook.com",
    password: "Admin123!",
    role: UserRole.ADMIN,
  },
  {
    name: "Demo Guest",
    email: "demo@venuebook.com",
    password: "Demo123!",
    role: UserRole.USER,
  },
];

async function main() {
  await prisma.booking.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.user.deleteMany();

  for (const venue of venues) {
    await prisma.venue.create({ data: venue });
  }

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 12);
    await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        password: hashedPassword,
        role: user.role,
      },
    });
  }

  console.log(`Seeded ${venues.length} venues and ${users.length} users`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
