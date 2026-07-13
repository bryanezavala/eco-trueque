"use client";

import { useTransition } from "react";
import { deliverRedemptionAction } from "@/app/actions/rewards";
import { Check } from "lucide-react";

interface DeliverRedemptionButtonProps {
  redemptionId: number;
}

export default function DeliverRedemptionButton({ redemptionId }: DeliverRedemptionButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDeliver = () => {
    if (confirm("¿Está seguro de marcar este premio como entregado?")) {
      startTransition(async () => {
        try {
          await deliverRedemptionAction(redemptionId);
        } catch (error) {
          alert("Ocurrió un error al registrar la entrega.");
        }
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleDeliver}
      disabled={isPending}
      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-semibold rounded-xl transition-all shadow-sm"
    >
      <Check className="w-3.5 h-3.5" />
      {isPending ? "Entregando..." : "Entregar"}
    </button>
  );
}
