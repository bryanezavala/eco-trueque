import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserPoints } from "@/app/actions/rewards";
import { db } from "@/lib/db";
import RewardsClient from "@/components/RewardsClient";
import BottomNavigation from "@/components/BottomNavigation";

export const dynamic = "force-dynamic";

export default async function RewardsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const pointsData = await getUserPoints(session.userId);

  const redemptionsResult = await db.execute({
    sql: `
      SELECT redemption_id, reward_name, points_spent, redeemed_at, status 
      FROM redemption 
      WHERE user_id = ? 
      ORDER BY redemption_id DESC
    `,
    args: [session.userId],
  });

  const redemptions = redemptionsResult.rows.map((row) => ({
    redemption_id: Number(row.redemption_id),
    reward_name: row.reward_name as string,
    points_spent: Number(row.points_spent),
    redeemed_at: row.redeemed_at as string,
    status: row.status as string,
  }));

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 font-sans pb-24 max-w-md mx-auto shadow-lg border-x border-neutral-100 dark:border-neutral-900">
      <header className="sticky top-0 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border-b border-neutral-150 dark:border-neutral-800 px-6 py-4 flex items-center justify-between z-10">
        <div>
          <h1 className="text-lg font-bold">Catálogo de Premios</h1>
          <p className="text-[11px] text-neutral-500">Canjea tus puntos por incentivos ecológicos</p>
        </div>
      </header>

      <RewardsClient 
        availablePoints={pointsData.availablePoints} 
        totalEarned={pointsData.totalEarned} 
        redemptions={redemptions} 
      />

      <BottomNavigation />
    </div>
  );
}
