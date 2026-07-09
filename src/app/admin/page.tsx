import { Header } from "@/components/Header";
import { AdminDashboard } from "@/components/AdminDashboard";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Operations dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Hospitality booking overview
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Monitor venue performance, recent reservations, and occupancy signals in one place.
          </p>
        </div>

        <AdminDashboard />
      </main>
    </div>
  );
}
