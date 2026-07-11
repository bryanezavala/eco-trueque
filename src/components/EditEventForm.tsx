"use client";

import { useActionState } from "react";
import { updateEventAction } from "@/app/actions/admin";
import { MapPin, Calendar, CheckCircle } from "lucide-react";

interface EditEventFormProps {
  event: {
    barter_event_id: number;
    location: string;
    event_date: string;
    status: string;
  };
}

export default function EditEventForm({ event }: EditEventFormProps) {
  const [state, formAction, isPending] = useActionState(updateEventAction, null);

  return (
    <form action={formAction} className="space-y-5 bg-neutral-950 border border-neutral-800/80 rounded-3xl p-6 shadow-xl">
      {state?.error && (
        <div className="p-3 text-xs bg-red-950/40 border border-red-800/40 text-red-400 rounded-xl text-center font-medium">
          {state.error}
        </div>
      )}

      {/* ID del evento oculto */}
      <input type="hidden" name="barter_event_id" value={event.barter_event_id} />

      {/* Dirección/Ubicación */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-neutral-350">
          Ubicación / Dirección del Evento
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-555 pointer-events-none">
            <MapPin className="w-4 h-4" />
          </span>
          <input
            id="location"
            name="location"
            type="text"
            required
            defaultValue={event.location}
            placeholder="Plaza Principal, Distrito, Ciudad"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white placeholder-neutral-600"
          />
        </div>
      </div>

      {/* Fecha del Evento */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-neutral-350">
          Fecha Programada
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-555 pointer-events-none">
            <Calendar className="w-4 h-4" />
          </span>
          <input
            id="event_date"
            name="event_date"
            type="date"
            required
            defaultValue={event.event_date}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white"
          />
        </div>
      </div>

      {/* Estado */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-neutral-350">
          Estado de la Campaña
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-555 pointer-events-none">
            <CheckCircle className="w-4 h-4" />
          </span>
          <select
            id="status"
            name="status"
            defaultValue={event.status}
            required
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white appearance-none"
          >
            <option value="upcoming">Próximo (Programado)</option>
            <option value="active">Activo (En Curso Hoy)</option>
            <option value="completed">Completado (Histórico)</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        {isPending ? "Guardando cambios..." : "Guardar Cambios"}
      </button>
    </form>
  );
}
