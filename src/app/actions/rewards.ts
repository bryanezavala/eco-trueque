"use server";

import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

const REWARDS_CATALOG: Record<string, number> = {
  "Kit de Semillas y Maceta Biodegradable": 150,
  "Cupón de Descuento S/ 10": 200,
  "Entrada de Cine + Combo Simple": 350,
  "Almuerzo Familiar para 4 Personas": 1000,
  "Bicicleta Urbana Ecológica": 3500,
};

export async function getUserPoints(userId: number) {
  // 1. Obtener puntos disponibles directamente de la columna 'points' del usuario
  const userResult = await db.execute({
    sql: "SELECT points FROM user WHERE user_id = ? LIMIT 1",
    args: [userId],
  });
  
  const availablePoints = Number(userResult.rows[0]?.points || 0);

  // 2. Calcular puntos totales acumulados históricamente de forma dinámica
  const earnedResult = await db.execute({
    sql: `
      SELECT 
        COALESCE(SUM(CASE WHEN ec.name = 'Plástico PET' THEN td.quantity * 10 ELSE 0 END), 0) +
        COALESCE(SUM(CASE WHEN ec.name = 'Latas de Aluminio' THEN td.quantity * 15 ELSE 0 END), 0) +
        COALESCE(SUM(CASE WHEN ec.name = 'Papel y Cartón' THEN td.quantity * 5 ELSE 0 END), 0) +
        COALESCE(SUM(CASE WHEN ec.name = 'Vidrio (Botellas)' THEN td.quantity * 3 ELSE 0 END), 0) as total_earned
      FROM transaction_detail td
      JOIN "transaction" t ON td.transaction_id = t.transaction_id
      JOIN event_catalog ec ON td.event_catalog_id = ec.event_catalog_id
      WHERE t.user_id = ? AND td.action = 'given'
    `,
    args: [userId],
  });

  const totalEarned = Math.floor(Number(earnedResult.rows[0]?.total_earned || 0));

  return {
    totalEarned,
    availablePoints,
  };
}

export async function redeemRewardAction(prevState: any, formData: FormData) {
  const session = await getSession();
  if (!session) {
    return { error: "Debe iniciar sesión para realizar un canje." };
  }

  const rewardName = formData.get("rewardName")?.toString();
  if (!rewardName || !(rewardName in REWARDS_CATALOG)) {
    return { error: "Premio no válido o no seleccionado." };
  }

  const pointsCost = REWARDS_CATALOG[rewardName];

  try {
    const pointsData = await getUserPoints(session.userId);
    if (pointsData.availablePoints < pointsCost) {
      return { error: `Puntos insuficientes. Requiere ${pointsCost} pts (disponibles: ${pointsData.availablePoints} pts).` };
    }

    const todayStr = new Date().toISOString().split("T")[0];

    // Descontar los puntos directamente de la columna 'points' del usuario
    await db.execute({
      sql: "UPDATE user SET points = points - ? WHERE user_id = ?",
      args: [pointsCost, session.userId],
    });

    // Registrar el canje en el historial
    await db.execute({
      sql: `
        INSERT INTO redemption (user_id, reward_name, points_spent, redeemed_at, status)
        VALUES (?, ?, ?, ?, 'pending')
      `,
      args: [session.userId, rewardName, pointsCost, todayStr],
    });

    revalidatePath("/rewards");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error en redeemRewardAction:", error);
    return { error: "Ocurrió un error inesperado al procesar el canje." };
  }
}

export async function deliverRedemptionAction(redemptionId: number) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("No autorizado");
  }

  try {
    await db.execute({
      sql: "UPDATE redemption SET status = 'delivered' WHERE redemption_id = ?",
      args: [redemptionId],
    });

    revalidatePath("/admin/redemptions");
    return { success: true };
  } catch (error) {
    console.error("Error en deliverRedemptionAction:", error);
    throw new Error("Error al actualizar la entrega.");
  }
}
