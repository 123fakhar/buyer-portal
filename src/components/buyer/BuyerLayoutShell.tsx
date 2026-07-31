import { BuyerSidebar } from "./BuyerSidebar";
import { BuyerHeader } from "./BuyerHeader";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function BuyerLayoutShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "BUYER") redirect("/login");

  const unreadCount = await db.notification.count({
    where: { userId: session.id, read: false },
  });

  return (
    <div className="min-h-screen gradient-bg">
      <BuyerSidebar unreadCount={unreadCount} />
      <BuyerHeader user={session} />
      <main className="ml-[260px] p-6">{children}</main>
    </div>
  );
}
