import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, MapPin, Calendar, Leaf, Sparkles } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (isNaN(eventId)) {
    notFound();
  }

  // 1. Obtener datos del evento
  const eventResult = await db.execute({
    sql: "SELECT * FROM barter_event WHERE barter_event_id = ? LIMIT 1",
    args: [eventId],
  });

  if (eventResult.rows.length === 0) {
    notFound();
  }

  const event = eventResult.rows[0];

  // 2. Obtener catálogo para este evento
  const catalogResult = await db.execute({
    sql: "SELECT * FROM event_catalog WHERE barter_event_id = ? ORDER BY type DESC, name ASC",
    args: [eventId],
  });

  const accepted = catalogResult.rows.filter((row) => row.type === "recycled_accepted");
  const offered = catalogResult.rows.filter((row) => row.type === "food_offered");

  const isActive = event.status === "active";

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-950 font-sans pb-10">
      {/* Cabecera */}
      <header className="sticky top-0 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200/50 dark:border-neutral-800/50 px-6 py-4 flex items-center gap-4 z-10">
        <Link
          href="/"
          className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-850 rounded-xl text-neutral-500 hover:text-neutral-950 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-base font-bold text-neutral-900 dark:text-white">Detalle de Evento</h1>
          <p className="text-[10px] text-neutral-500">Catálogo de Intercambio</p>
        </div>
      </header>

      {/* Info Tarjeta Principal */}
      <div className="px-6 pt-6">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-850 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                isActive
                  ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
              }`}
            >
              {isActive ? <Sparkles className="w-3 h-3 fill-current animate-pulse" /> : <Calendar className="w-3 h-3" />}
              {isActive ? "Activo Hoy" : "Próximamente"}
            </span>

            <span className="text-xs font-semibold text-neutral-500">{event.event_date as string}</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2.5 text-neutral-700 dark:text-neutral-300">
              <MapPin className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
              <span className="text-sm font-semibold leading-tight">{event.location as string}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sección Materiales Aceptados */}
      <div className="px-6 pt-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center shadow-sm">
            <Leaf className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Materiales Aceptados</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {accepted.map((item) => (
            <div
              key={item.event_catalog_id as number}
              className="bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20 rounded-2xl p-4 flex flex-col justify-between min-h-[90px] shadow-sm"
            >
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 leading-tight">
                {item.name as string}
              </span>
              <span className="text-[10px] text-neutral-500 font-semibold mt-2">
                Unidad: {item.unit as string}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sección Alimentos Ofrecidos */}
      <div className="px-6 pt-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 rounded-lg flex items-center justify-center shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Alimentos Ofrecidos</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {offered.map((item) => (
            <div
              key={item.event_catalog_id as number}
              className="bg-orange-50/20 dark:bg-orange-950/5 border border-orange-100/30 dark:border-orange-900/10 rounded-2xl p-4 flex flex-col justify-between min-h-[90px] shadow-sm"
            >
              <span className="text-xs font-bold text-orange-850 dark:text-orange-350 leading-tight">
                {item.name as string}
              </span>
              <span className="text-[10px] text-neutral-500 font-semibold mt-2">
                Unidad: {item.unit as string}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
