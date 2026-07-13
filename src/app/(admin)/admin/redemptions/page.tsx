import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, Gift, ShieldAlert, CheckCircle2, Clock, Mail, User } from "lucide-react";
import AdminTabs from "@/components/AdminTabs";
import DeliverRedemptionButton from "@/components/DeliverRedemptionButton";

export const dynamic = "force-dynamic";

export default async function AdminRedemptionsPage() {
  // Obtener todos los canjes ordenados por pendientes primero, luego por fecha reciente
  const redemptionsResult = await db.execute(`
    SELECT 
      r.redemption_id,
      r.reward_name,
      r.points_spent,
      r.redeemed_at,
      r.status,
      u.name as user_name,
      u.email as user_email
    FROM redemption r
    JOIN user u ON r.user_id = u.user_id
    ORDER BY r.status DESC, r.redeemed_at DESC
  `);

  const redemptions = redemptionsResult.rows.map((row) => ({
    redemption_id: Number(row.redemption_id),
    reward_name: row.reward_name as string,
    points_spent: Number(row.points_spent),
    redeemed_at: row.redeemed_at as string,
    status: row.status as string,
    user_name: row.user_name as string,
    user_email: row.user_email as string,
  }));

  const pendingCount = redemptions.filter((r) => r.status === "pending").length;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-24 max-w-md mx-auto shadow-lg border-x border-neutral-800">
      {/* Cabecera */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center gap-4 z-10">
        <Link
          href="/admin"
          className="p-2 hover:bg-neutral-800 rounded-xl text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-base font-bold text-white">Entregar Premios</h1>
          <p className="text-[10px] text-neutral-500">Gestión de Canje de Incentivos</p>
        </div>
      </header>

      {/* Contenedor Principal */}
      <div className="px-6 pt-6 flex-1 space-y-6 overflow-y-auto">
        
        {/* Resumen de Pendientes */}
        <div className="bg-neutral-950 border border-neutral-800 rounded-3xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Canjes Pendientes</span>
            <div className="text-2xl font-extrabold text-white">{pendingCount}</div>
          </div>
          <div className="p-3 bg-amber-950/30 border border-amber-500/20 text-amber-400 rounded-2xl">
            <Gift className="w-5 h-5" />
          </div>
        </div>

        {/* Listado de Canjes */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            Solicitudes de Canje
          </h2>

          {redemptions.length === 0 ? (
            <div className="p-8 text-center bg-neutral-950 border border-dashed border-neutral-800 rounded-3xl text-xs text-neutral-500">
              No se han registrado solicitudes de canjes aún.
            </div>
          ) : (
            <div className="space-y-4">
              {redemptions.map((red) => (
                <div
                  key={red.redemption_id}
                  className="bg-neutral-950 border border-neutral-800/80 rounded-3xl p-4 space-y-4 shadow-sm"
                >
                  {/* Detalles del Canje */}
                  <div className="flex justify-between items-start gap-3">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded-full border border-emerald-500/10">
                        {red.points_spent} pts gastados
                      </span>
                      <h3 className="text-xs font-bold text-white mt-1.5">{red.reward_name}</h3>
                      <p className="text-[9px] text-neutral-500">Solicitado el {red.redeemed_at}</p>
                    </div>
                    
                    {red.status === "delivered" ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-950/40 text-emerald-400 rounded-full text-[9px] font-bold border border-emerald-500/10">
                        <CheckCircle2 className="w-3 h-3" />
                        Entregado
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-950/40 text-amber-400 rounded-full text-[9px] font-bold border border-amber-500/10">
                        <Clock className="w-3 h-3" />
                        Pendiente
                      </span>
                    )}
                  </div>

                  {/* Beneficiario */}
                  <div className="pt-3 border-t border-neutral-900 flex flex-col gap-1.5 text-[10px] text-neutral-400">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-neutral-600" />
                      <span className="font-semibold text-neutral-300">{red.user_name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-neutral-600" />
                      <span>{red.user_email}</span>
                    </div>
                  </div>

                  {/* Acción si está pendiente */}
                  {red.status === "pending" && (
                    <div className="pt-3 border-t border-neutral-900 flex justify-end">
                      <DeliverRedemptionButton redemptionId={red.redemption_id} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AdminTabs />
    </div>
  );
}
