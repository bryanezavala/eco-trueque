"use client";

import { useActionState } from "react";
import { createEventAction } from "@/app/actions/admin";
import Link from "next/link";
import { ArrowLeft, MapPin, Calendar, CheckCircle } from "lucide-react";

export default function NewEventPage() {
  const [state, formAction, isPending] = useActionState(createEventAction, null);

  // Obtener fecha de hoy en formato YYYY-MM-DD
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-10">
      {/* Cabecera */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center gap-4 z-10">
        <Link
          href="/admin"
          className="p-2 hover:bg-neutral-800 rounded-xl text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-base font-bold text-white">Nuevo Evento</h1>
          <p className="text-[10px] text-neutral-500">Registrar Campaña de Trueque</p>
        </div>
      </header>

      {/* Formulario */}
      <div className="px-6 pt-6 max-w-sm mx-auto w-full space-y-6">
        <form action={formAction} className="space-y-5 bg-neutral-950 border border-neutral-800/80 rounded-3xl p-6 shadow-xl">
          {state?.error && (
            <div className="p-3 text-xs bg-red-950/40 border border-red-800/40 text-red-400 rounded-xl text-center font-medium">
              {state.error}
            </div>
          )}

          {/* Dirección/Ubicación */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-350">
              Ubicación / Dirección del Evento
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-550 pointer-events-none">
                <MapPin className="w-4 h-4" />
              </span>
              <input
                id="location"
                name="location"
                type="text"
                required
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
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-550 pointer-events-none">
                <Calendar className="w-4 h-4" />
              </span>
              <input
                id="event_date"
                name="event_date"
                type="date"
                required
                defaultValue={todayStr}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white"
              />
            </div>
          </div>

          {/* Estado Inicial */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-350">
              Estado de la Campaña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-550 pointer-events-none">
                <CheckCircle className="w-4 h-4" />
              </span>
              <select
                id="status"
                name="status"
                defaultValue="upcoming"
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
            {isPending ? "Registrando evento..." : "Registrar Evento"}
          </button>
        </form>

        <p className="text-center text-[10px] text-neutral-500 leading-normal max-w-[280px] mx-auto">
          * Al registrar un nuevo evento se generará de manera automática su catálogo de trueque estándar (4 materiales aceptados y 8 alimentos ofrecidos).
        </p>
      </div>
    </div>
  );
}
