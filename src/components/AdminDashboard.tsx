import { format } from "date-fns";
import { CalendarCheck2, Hotel, TrendingUp, UserCircle2, Users } from "lucide-react";
import { db } from "@/lib/db";

export async function AdminDashboard() {
  const [venues, bookings, users, bookingCount, confirmedCount, userCount] =
    await Promise.all([
    db.venue.findMany({
      include: { _count: { select: { bookings: true } } },
      orderBy: { name: "asc" },
    }),
    db.booking.findMany({
      include: { venue: true, user: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.booking.count(),
    db.booking.count({ where: { status: "CONFIRMED" } }),
    db.user.count(),
  ]);

  const occupancyRate =
    venues.length > 0
      ? Math.round(
          (venues.reduce((sum, venue) => sum + venue._count.bookings, 0) /
            venues.reduce((sum, venue) => sum + venue.capacity, 0)) *
            100
        )
      : 0;

  const stats = [
    {
      label: "Active venues",
      value: venues.length,
      icon: Hotel,
      hint: "Restaurants, hotels, and bars",
    },
    {
      label: "Total bookings",
      value: bookingCount,
      icon: CalendarCheck2,
      hint: `${confirmedCount} confirmed`,
    },
    {
      label: "Avg. occupancy signal",
      value: `${occupancyRate}%`,
      icon: TrendingUp,
      hint: "Based on capacity vs bookings",
    },
    {
      label: "Registered users",
      value: userCount,
      icon: Users,
      hint: "Guest and admin accounts",
    },
    {
      label: "Guests served",
      value: bookings.reduce((sum, booking) => sum + booking.partySize, 0),
      icon: CalendarCheck2,
      hint: "Across recent reservations",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <stat.icon className="h-5 w-5 text-teal-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stat.value}</p>
            <p className="mt-1 text-sm text-slate-500">{stat.hint}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recent bookings</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Guest</th>
                  <th className="py-2 pr-4 font-medium">Venue</th>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      No bookings yet. Create one from a venue page.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{booking.guestName}</p>
                        <p className="text-slate-500">{booking.guestEmail}</p>
                        {booking.user && (
                          <p className="text-xs text-teal-700">
                            Account: {booking.user.email}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{booking.venue.name}</td>
                      <td className="py-3 pr-4 text-slate-700">
                        {format(booking.date, "dd MMM yyyy")}
                        {booking.timeSlot ? ` · ${booking.timeSlot}` : ""}
                      </td>
                      <td className="py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Venue performance</h2>
          <ul className="mt-4 space-y-4">
            {venues.map((venue) => (
              <li
                key={venue.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">{venue.name}</p>
                  <p className="text-sm text-slate-500">
                    {venue.type} · {venue.location}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {venue._count.bookings} bookings
                  </p>
                  <p className="text-xs text-slate-500">Cap. {venue.capacity}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Registered users</h2>
            <p className="mt-1 text-sm text-slate-500">
              New signups are saved to the database when guests create an account.
            </p>
          </div>
          <UserCircle2 className="h-6 w-6 text-teal-600" />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Role</th>
                <th className="py-2 pr-4 font-medium">Bookings</th>
                <th className="py-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium text-slate-900">{user.name}</td>
                  <td className="py-3 pr-4 text-slate-700">{user.email}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        user.role === "ADMIN"
                          ? "bg-slate-900 text-white"
                          : "bg-teal-100 text-teal-800"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{user._count.bookings}</td>
                  <td className="py-3 text-slate-700">
                    {format(user.createdAt, "dd MMM yyyy")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
