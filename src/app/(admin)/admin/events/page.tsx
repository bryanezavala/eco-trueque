import { db } from "@/lib/db";
import Link from "next/link";
import AdminTabs from "@/components/AdminTabs";
import DeleteButton from "@/components/DeleteButton";
import { deleteEventAction } from "@/app/actions/admin";
import { logoutAction } from "@/app/actions/auth";
import { ShieldCheck, Edit2, LogOut, ChevronLeft, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; page?: string }>;
}) {
  const params = await searchParams;
  const selectedCity = params.city || "";
  const page = Number(params.page) || 1;
  const limit = 5;
  const offset = (page - 1) * limit;

  // 1. Obtener total de registros para paginación
  let countSql = "SELECT COUNT(barter_event_id) as count FROM barter_event";
  const countArgs: any[] = [];
  if (selectedCity) {
    countSql += " WHERE location LIKE ?";
    countArgs.push(`%${selectedCity}%`);
  }

  const countResult = await db.execute({ sql: countSql, args: countArgs });
  const totalRecords = Number(countResult.rows[0]?.count || 0);
  const totalPages = Math.ceil(totalRecords / limit) || 1;

  // 2. Obtener registros paginados
  let selectSql = "SELECT * FROM barter_event";
  const selectArgs: any[] = [];
  if (selectedCity) {
    selectSql += " WHERE location LIKE ?";
    selectArgs.push(`%${selectedCity}%`);
  }
  selectSql += " ORDER BY event_date DESC LIMIT ? OFFSET ?";
  selectArgs.push(limit, offset);

  const eventsResult = await db.execute({ sql: selectSql, args: selectArgs });
  const events = eventsResult.rows;

  const cities = ["Arequipa", "Cusco", "Puno", "Huancayo"];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-24">
      {/* Cabecera Admin */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-950/50 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Campañas</h1>
            <p className="text-[10px] text-neutral-500">Gestión de Eventos</p>
          </div>
        </div>

        <form action={logoutAction} className="flex items-center">
          <button
            type="submit"
            className="p-2 hover:bg-neutral-850 rounded-xl text-neutral-500 hover:text-red-400 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </form>
      </header>

      {/* Tabs */}
      <AdminTabs />

      {/* Selector de Ciudades */}
      <div className="px-6 pt-6">
        <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2.5">
          Filtrar por Ciudad
        </h3>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Link
            href="/admin/events"
            className={`px-3 py-1.5 text-[10px] font-bold rounded-xl border transition-all whitespace-nowrap ${
              selectedCity === ""
                ? "bg-emerald-950 text-emerald-400 border-emerald-800/40"
                : "bg-neutral-950 text-neutral-400 border-neutral-800/80 hover:text-neutral-200"
            }`}
          >
            Todos
          </Link>
          {cities.map((city) => (
            <Link
              key={city}
              href={`/admin/events?city=${city}`}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-xl border transition-all whitespace-nowrap ${
                selectedCity === city
                  ? "bg-emerald-950 text-emerald-400 border-emerald-800/40"
                  : "bg-neutral-950 text-neutral-400 border-neutral-800/80 hover:text-neutral-200"
              }`}
            >
              {city}
            </Link>
          ))}
        </div>
      </div>

      {/* Listado de Eventos */}
      <div className="px-6 pt-4 flex-1 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
            Listado de Eventos
          </h3>
          <span className="text-[10px] font-bold text-neutral-600">Total: {totalRecords}</span>
        </div>

        {events.length === 0 ? (
          <div className="bg-neutral-955 border border-neutral-850 rounded-2xl p-6 text-center text-xs text-neutral-550">
            No se encontraron eventos para esta ciudad.
          </div>
        ) : (
          events.map((event) => {
            const eventId = Number(event.barter_event_id);
            const isActive = event.status === "active";
            const isCompleted = event.status === "completed";

            return (
              <div
                key={eventId}
                className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 flex justify-between items-center shadow-sm"
              >
                <div className="space-y-1.5 max-w-[70%]">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                        isActive
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800/40"
                          : isCompleted
                          ? "bg-neutral-900 text-neutral-500"
                          : "bg-blue-955 text-blue-400 border border-blue-800/40"
                      }`}
                    >
                      {event.status as string}
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-500">{event.event_date as string}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate">{event.location as string}</h4>
                </div>

                <div className="flex items-center gap-1">
                  {/* Editar */}
                  <Link
                    href={`/admin/events/${eventId}/edit`}
                    className="p-2 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-xl transition-colors"
                    title="Editar Evento"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Link>

                  {/* Eliminar */}
                  <DeleteButton
                    action={deleteEventAction.bind(null, eventId)}
                    confirmMessage="¿Está seguro de eliminar este evento y todos sus registros asociados?"
                    className="p-2 hover:bg-neutral-800 text-neutral-450 hover:text-red-400 rounded-xl transition-colors"
                    title="Eliminar Evento"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="px-6 pt-6 flex items-center justify-between">
          <Link
            href={`/admin/events?page=${page - 1}${selectedCity ? `&city=${selectedCity}` : ""}`}
            className={`flex items-center gap-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-450 hover:text-white transition-all ${
              page <= 1 ? "pointer-events-none opacity-40" : ""
            }`}
          >
            Anterior
          </Link>

          <span className="text-[10px] font-semibold text-neutral-500">
            Página {page} de {totalPages}
          </span>

          <Link
            href={`/admin/events?page=${page + 1}${selectedCity ? `&city=${selectedCity}` : ""}`}
            className={`flex items-center gap-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-450 hover:text-white transition-all ${
              page >= totalPages ? "pointer-events-none opacity-40" : ""
            }`}
          >
            Siguiente
          </Link>
        </div>
      )}
    </div>
  );
}
