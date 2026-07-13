"use client";

import { useActionState } from "react";
import { redeemRewardAction } from "@/app/actions/rewards";
import { 
  Award, Sprout, Ticket, Gift, Utensils, 
  Bike, CheckCircle2, Clock, Leaf 
} from "lucide-react";

interface Redemption {
  redemption_id: number;
  reward_name: string;
  points_spent: number;
  redeemed_at: string;
  status: string;
}

interface RewardsClientProps {
  availablePoints: number;
  totalEarned: number;
  redemptions: Redemption[];
}

const CATALOG = [
  {
    name: "Kit de Semillas y Maceta Biodegradable",
    cost: 150,
    description: "Maceta de fibra de coco biodegradable con semillas orgánicas de hortalizas para tu huerto casero.",
    icon: Sprout,
    color: "emerald",
  },
  {
    name: "Cupón de Descuento S/ 10",
    cost: 200,
    description: "Cupón válido para compras de alimentos de primera necesidad en tiendas asociadas de la universidad.",
    icon: Ticket,
    color: "blue",
  },
  {
    name: "Entrada de Cine + Combo Simple",
    cost: 350,
    description: "Una entrada de cine 2D + combo regular de popcorn y gaseosa en cines afiliados locales.",
    icon: Gift,
    color: "purple",
  },
  {
    name: "Almuerzo Familiar para 4 Personas",
    cost: 1000,
    description: "Un vale para un almuerzo familiar completo (Pollo a la Brasa o similar) para 4 personas.",
    icon: Utensils,
    color: "orange",
  },
  {
    name: "Bicicleta Urbana Ecológica",
    cost: 3500,
    description: "Bicicleta de paseo equipada para transporte urbano sostenible. Premio mayor para recicladores top.",
    icon: Bike,
    color: "teal",
  },
];

export default function RewardsClient({ availablePoints, totalEarned, redemptions }: RewardsClientProps) {
  const [state, formAction, isPending] = useActionState(redeemRewardAction, null);

  return (
    <div className="px-6 pt-6 space-y-6 overflow-y-auto flex-1">
      {/* Mensajes de Estado */}
      {state?.error && (
        <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-800/30 text-red-600 dark:text-red-400 rounded-xl text-center font-medium">
          {state.error}
        </div>
      )}
      {state?.success && (
        <div className="p-3 text-xs bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-center font-medium">
          ¡Canje realizado con éxito! Tu premio estará pendiente de entrega por el administrador.
        </div>
      )}

      {/* Resumen de Puntos Tarjeta Premium */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-5 shadow-lg flex flex-col justify-between">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex justify-between items-start">
          <div className="space-y-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100">Mis Puntos Ecológicos</span>
            <div className="text-3xl font-extrabold flex items-baseline gap-1">
              {availablePoints}
              <span className="text-xs font-normal text-emerald-150">pts disponibles</span>
            </div>
          </div>
          <div className="p-2 bg-white/10 rounded-2xl">
            <Leaf className="w-5 h-5 text-emerald-100" />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-xs text-emerald-100">
          <span>Histórico acumulado</span>
          <span className="font-bold text-white">{totalEarned} pts</span>
        </div>
      </div>

      {/* Catálogo de Premios */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-emerald-500" />
          Premios Disponibles
        </h2>

        <div className="space-y-4">
          {CATALOG.map((item) => {
            const Icon = item.icon;
            const progress = Math.min(100, Math.round((availablePoints / item.cost) * 100));
            const hasEnoughPoints = availablePoints >= item.cost;

            return (
              <div 
                key={item.name} 
                className="bg-white dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-850 rounded-3xl p-4 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                <div className="flex gap-3">
                  <div className={`p-3 bg-neutral-50 dark:bg-neutral-850 text-emerald-500 rounded-2xl flex-shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-xs font-bold text-neutral-900 dark:text-white leading-snug">
                        {item.name}
                      </h3>
                      <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {item.cost} pts
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-normal">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[9px] text-neutral-500 font-semibold">
                    <span>Progreso de puntos</span>
                    <span>{progress}% ({availablePoints} / {item.cost} pts)</span>
                  </div>
                  <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 bg-emerald-500`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Formulario de Canje */}
                {hasEnoughPoints ? (
                  <form action={formAction}>
                    <input type="hidden" name="rewardName" value={item.name} />
                    <button
                      type="submit"
                      disabled={isPending}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-2xl text-xs transition-colors shadow-sm disabled:opacity-50"
                    >
                      {isPending ? "Canjeando..." : "Canjear Premio"}
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 font-semibold rounded-2xl text-xs cursor-not-allowed"
                  >
                    Faltan {item.cost - availablePoints} pts
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Historial de Canjes */}
      <div className="space-y-4 pb-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-emerald-500" />
          Mi Historial de Canjes
        </h2>

        {redemptions.length === 0 ? (
          <div className="p-6 text-center bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl text-xs text-neutral-500">
            Aún no has realizado ningún canje.
          </div>
        ) : (
          <div className="space-y-3">
            {redemptions.map((red) => (
              <div 
                key={red.redemption_id} 
                className="bg-white dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-850 rounded-2xl p-3.5 flex justify-between items-center gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-neutral-900 dark:text-white">
                    {red.reward_name}
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Canjeado el {red.redeemed_at} • {red.points_spent} pts
                  </div>
                </div>

                {red.status === "delivered" ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Entregado
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-full text-[10px] font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    Pendiente
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
