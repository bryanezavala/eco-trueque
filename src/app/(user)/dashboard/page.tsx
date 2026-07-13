import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { History, Leaf, Sparkles, Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserPoints } from "@/app/actions/rewards";

export const dynamic = "force-dynamic";

interface BarterDetail {
  quantity: number;
  action: "given" | "received";
  name: string;
  unit: string;
}

interface BarterTx {
  transactionId: number;
  createdAt: string;
  location: string;
  eventDate: string;
  details: BarterDetail[];
}

export default async function DashboardPage() {
  const session = await getSession();
  const userId = session?.userId; // Use camelCase userId from SessionPayload

  if (!userId) {
    redirect("/login");
  }

  // Obtener puntos del usuario
  const pointsData = await getUserPoints(userId);

  // Realizar un único query con JOIN para evitar consultas N+1
  const result = await db.execute({
    sql: `
      SELECT 
        t.transaction_id,
        t.created_at,
        e.location,
        e.event_date,
        td.quantity,
        td.action,
        c.name,
        c.unit
      FROM "transaction" t
      JOIN barter_event e ON t.barter_event_id = e.barter_event_id
      JOIN "transaction_detail" td ON t.transaction_id = td.transaction_id
      JOIN event_catalog c ON td.event_catalog_id = c.event_catalog_id
      WHERE t.user_id = ?
      ORDER BY t.created_at DESC
    `,
    args: [userId],
  });

  // Agrupar en memoria
  const transactionsMap: Record<number, BarterTx> = {};
  for (const row of result.rows) {
    const txId = Number(row.transaction_id);
    if (!transactionsMap[txId]) {
      transactionsMap[txId] = {
        transactionId: txId,
        createdAt: row.created_at as string,
        location: row.location as string,
        eventDate: row.event_date as string,
        details: [],
      };
    }
    transactionsMap[txId].details.push({
      quantity: Number(row.quantity),
      action: row.action as "given" | "received",
      name: row.name as string,
      unit: row.unit as string,
    });
  }

  const transactions = Object.values(transactionsMap).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-950 font-sans pb-10">
      <header className="sticky top-0 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200/50 dark:border-neutral-800/50 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <History className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-neutral-900 dark:text-white">Mis Trueques</h1>
            <p className="text-[10px] text-neutral-500">Historial Personal</p>
          </div>
        </div>
      </header>

      <div className="px-6 pt-6 flex-1 space-y-6">
        {/* Card de Puntos Ecológicos */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">Mis Puntos Ecológicos</span>
              <div className="text-3xl font-extrabold flex items-baseline gap-1">
                {pointsData.availablePoints}
                <span className="text-xs font-normal text-emerald-150">pts disponibles</span>
              </div>
            </div>
            <Link 
              href="/rewards"
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 active:bg-white/30 text-white text-[10px] font-bold rounded-xl transition-all"
            >
              Canjear
            </Link>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[10px] text-emerald-100">
            <span>Historial acumulado</span>
            <span className="font-bold text-white">{pointsData.totalEarned} pts</span>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-8 text-center mt-10">
            <History className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Aún no tienes trueques</p>
            <p className="text-xs text-neutral-500 mt-1">
              Participa en un evento de trueque activo para ver tu historial aquí.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center justify-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              Ver Eventos Activos
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx) => {
              const givenItems = tx.details.filter((d) => d.action === "given");
              const receivedItems = tx.details.filter((d) => d.action === "received");
              
              // Formatear fecha
              const dateStr = new Date(tx.createdAt).toLocaleDateString("es-PE", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={tx.transactionId}
                  className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-850 rounded-3xl p-5 shadow-sm space-y-4"
                >
                  {/* Encabezado de la transacción */}
                  <div className="flex justify-between items-start border-b border-neutral-100 dark:border-neutral-800 pb-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-450 mb-0.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="text-[10px] font-semibold uppercase tracking-wide">
                          {tx.location.split(",")[1]?.trim() || "Eco-Trueque"}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 line-clamp-1 leading-tight">
                        {tx.location}
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-neutral-500 whitespace-nowrap">
                      {dateStr}
                    </span>
                  </div>

                  {/* Detalle de Entregas y Recepciones */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    {/* Lo que entregó (Reciclaje) */}
                    <div className="space-y-1.5">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-[10px] uppercase tracking-wider block">
                        Entregaste
                      </span>
                      {givenItems.length === 0 ? (
                        <span className="text-neutral-400 italic">Nada</span>
                      ) : (
                        <div className="space-y-1">
                          {givenItems.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-100/10 dark:border-emerald-900/10 rounded-xl px-2.5 py-1 text-neutral-800 dark:text-neutral-200">
                              <span className="font-medium truncate mr-1">{item.name}</span>
                              <span className="font-bold shrink-0">{item.quantity} {item.unit}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Lo que recibió (Alimentos) */}
                    <div className="space-y-1.5">
                      <span className="font-semibold text-orange-500 dark:text-orange-400 text-[10px] uppercase tracking-wider block">
                        Recibiste
                      </span>
                      {receivedItems.length === 0 ? (
                        <span className="text-neutral-400 italic">Nada</span>
                      ) : (
                        <div className="space-y-1">
                          {receivedItems.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-orange-50/10 dark:bg-orange-950/5 border border-orange-100/10 dark:border-orange-900/10 rounded-xl px-2.5 py-1 text-neutral-800 dark:text-neutral-200">
                              <span className="font-medium truncate mr-1">{item.name}</span>
                              <span className="font-bold shrink-0">{item.quantity} {item.unit}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
