import { getAuthSession } from "@/lib/auth";
import DashboardContainer from "@/components/DashboardContainer";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuthSession();

  if (!session) {
    return null;
  }

  return (
    <DashboardContainer user={session.user as any}>
      {children}
    </DashboardContainer>
  );
}
