import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { Calendar, MapPin, Leaf, LogOut, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { getUserPoints } from "@/app/actions/rewards";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const session = await getSession();
  const params = await searchParams;
  const selectedCity = params.city || "";

  // 1. Obtener puntos del usuario
  let pointsData = { availablePoints: 0, totalEarned: 0 };
  if (session?.userId) {
    pointsData = await getUserPoints(session.userId);
  }

  // 1. Obtener eventos activos y próximos
  let query = "SELECT * FROM barter_event WHERE status IN ('active', 'upcoming') ";
  const args: any[] = [];
  
  if (selectedCity) {
    query += "AND location LIKE ? ";
    args.push(`%${selectedCity}%`);
  }
  query += "ORDER BY status ASC, event_date ASC";

  const eventsResult = await db.execute({ sql: query, args });
  const events = eventsResult.rows;

  // 2. Obtener resúmenes del catálogo para los eventos mostrados
  const catalogResult = await db.execute("SELECT barter_event_id, type, name FROM event_catalog");
  const catalogMap: Record<number, { accepted: string[]; offered: string[] }> = {};
  
  for (const row of catalogResult.rows) {
    const eventId = Number(row.barter_event_id);
    const type = row.type as string;
    const name = row.name as string;

    if (!catalogMap[eventId]) {
      catalogMap[eventId] = { accepted: [], offered: [] };
    }

    if (type === "recycled_accepted") {
      // Evitar duplicados si existieran
      if (!catalogMap[eventId].accepted.includes(name)) {
        catalogMap[eventId].accepted.push(name);
      }
    } else {
      if (!catalogMap[eventId].offered.includes(name)) {
        catalogMap[eventId].offered.push(name);
      }
    }
  }

  const cities = ["Arequipa", "Cusco", "Puno", "Huancayo"];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-950 font-sans pb-10">
      {/* Cabecera */}
      <header className="sticky top-0 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200/50 dark:border-neutral-800/50 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Leaf className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-neutral-900 dark:text-white">Eco-Trueque</h1>
            <p className="text-[10px] text-neutral-500">Reciclaje por Alimentos</p>
          </div>
        </div>

        <form action={logoutAction} className="flex items-center">
          <button
            type="submit"
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-850 rounded-xl text-neutral-500 hover:text-red-500 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </form>
      </header>

      {/* Saludo */}
      <div className="px-6 pt-6">
        <div className="bg-emerald-600 dark:bg-emerald-800 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Leaf className="w-32 h-32" />
          </div>
          <p className="text-xs text-emerald-100 font-medium">¡Hola de nuevo!</p>
          <div className="flex justify-between items-center mt-0.5">
            <h2 className="text-lg font-bold">{session?.name}</h2>
            {session && (
              <Link
                href="/rewards"
                className="flex items-center gap-1.5 px-3 py-1 bg-white/15 hover:bg-white/25 active:bg-white/35 rounded-full text-xs font-bold text-white transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                <span>{pointsData.availablePoints} pts</span>
              </Link>
            )}
          </div>
          <p className="text-xs text-emerald-100/90 mt-2.5 leading-relaxed max-w-[85%]">
            Revisa los eventos activos hoy para llevar tu reciclaje y canjearlo por alimentos de primera necesidad.
          </p>
        </div>
      </div>

      {/* Selector de Ciudades */}
      <div className="px-6 pt-6">
        <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-3">
          Filtrar por Ciudad
        </h3>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Link
            href="/"
            className={`px-4 py-2 text-xs font-semibold rounded-2xl border transition-all whitespace-nowrap ${
              selectedCity === ""
                ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                : "bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800"
            }`}
          >
            Todos
          </Link>
          {cities.map((city) => (
            <Link
              key={city}
              href={`/?city=${city}`}
              className={`px-4 py-2 text-xs font-semibold rounded-2xl border transition-all whitespace-nowrap ${
                selectedCity === city
                  ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                  : "bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800"
              }`}
            >
              {city}
            </Link>
          ))}
        </div>
      </div>

      {/* Lista de Eventos */}
      <div className="px-6 pt-4 flex-1 space-y-4">
        <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1">
          Eventos en tu Región
        </h3>

        {events.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-8 text-center">
            <Calendar className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">No hay eventos activos</p>
            <p className="text-xs text-neutral-500 mt-1">Intenta seleccionando otra ciudad o regresa más tarde.</p>
          </div>
        ) : (
          events.map((event) => {
            const eventId = Number(event.barter_event_id);
            const eventCatalog = catalogMap[eventId] || { accepted: [], offered: [] };
            const isActive = event.status === "active";

            return (
              <div
                key={eventId}
                className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-850 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Badge de Estado */}
                <div className="flex justify-between items-start mb-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400"
                        : "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Sparkles className="w-3 h-3 fill-current" />
                        Activo Hoy
                      </>
                    ) : (
                      <>
                        <Calendar className="w-3 h-3" />
                        Próximamente
                      </>
                    )}
                  </span>

                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    {event.event_date as string}
                  </span>
                </div>

                {/* Título/Locación */}
                <h4 className="font-bold text-neutral-900 dark:text-white text-sm leading-tight mb-2">
                  {event.location as string}
                </h4>

                {/* Resumen del Catálogo */}
                <div className="space-y-2 mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs">
                  <div className="flex items-start gap-2">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 min-w-[65px]">Recibe:</span>
                    <span className="text-neutral-600 dark:text-neutral-400 line-clamp-1">
                      {eventCatalog.accepted.slice(0, 3).join(", ")}
                      {eventCatalog.accepted.length > 3 ? "..." : ""}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-semibold text-orange-500 dark:text-orange-400 min-w-[65px]">Ofrece:</span>
                    <span className="text-neutral-600 dark:text-neutral-400 line-clamp-1">
                      {eventCatalog.offered.slice(0, 3).join(", ")}
                      {eventCatalog.offered.length > 3 ? "..." : ""}
                    </span>
                  </div>
                </div>

                {/* Enlace para Ver Detalles */}
                <Link
                  href={`/events/${eventId}`}
                  className="mt-4 w-full py-2 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-2xl flex items-center justify-center gap-1 transition-all shadow-sm"
                >
                  Ver Catálogo de Trueque
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
