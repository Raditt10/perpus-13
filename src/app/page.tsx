import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";

export default async function Home() {
  const session = await getAuthSession();

  if (!session) {
    redirect("/login");
  }

  // Redirect to respective dashboard based on role
  if (session.user.role === "admin") {
    redirect("/admin");
  } else if (session.user.role === "petugas") {
    redirect("/petugas");
  } else {
    redirect("/peminjam");
  }
}
