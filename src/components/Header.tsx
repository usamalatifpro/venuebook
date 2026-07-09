import { auth } from "@/auth";
import { Navbar } from "@/components/Navbar";

export async function Header() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <Navbar
      isLoggedIn={Boolean(session?.user)}
      isAdmin={isAdmin}
      userName={session?.user?.name ?? undefined}
      userRole={session?.user?.role}
    />
  );
}
