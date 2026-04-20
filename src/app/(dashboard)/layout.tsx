import { getAuthSession } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuthSession();

  if (!session) {
    return null; // Akan dialihkan oleh middleware
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar role={session.user.role} />
      <div className="flex flex-col flex-1 w-full relative">
        <Header user={session.user} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
