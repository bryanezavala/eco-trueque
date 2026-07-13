import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import Link from "next/link";
import AdminTabs from "@/components/AdminTabs";
import { 
  ShieldCheck, Plus, Calendar, LogOut, 
  ArrowUpRight, ArrowDownLeft, Users, RefreshCw 
} from "lucide-react";

export default async function AdminPage() {
  const session = await getSession();

  // 1. Obtener Métricas Generales
  const usersCountResult = await db.execute("SELECT COUNT(user_id) as count FROM user WHERE role = 'user'");
  const totalUsers = Number(usersCountResult.rows[0]?.count || 0);

  const activeEventsResult = await db.execute("SELECT COUNT(barter_event_id) as count FROM barter_event WHERE status = 'active'");
  const activeEvents = Number(activeEventsResult.rows[0]?.count || 0);

  const givenSumResult = await db.execute("SELECT SUM(quantity) as total FROM transaction_detail WHERE action = 'given'");
  const totalRecycled = parseFloat(givenSumResult.rows[0]?.total as string || "0").toFixed(1);

  const receivedSumResult = await db.execute("SELECT SUM(quantity) as total FROM transaction_detail WHERE action = 'received'");
  const totalFood = parseFloat(receivedSumResult.rows[0]?.total as string || "0").toFixed(0);

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-24">
      {/* Cabecera Admin */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-950/50 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Consola Admin</h1>
            <p className="text-[10px] text-neutral-500">Gestión de Eco-Trueque</p>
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

      {/* Acciones Rápidas */}
      <div className="px-6 pt-6 grid grid-cols-2 gap-3">
        <Link
          href="/admin/events/new"
          className="flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-2xl text-xs transition-colors shadow-md animate-fade-in"
        >
          <Plus className="w-4 h-4" />
          Crear Evento
        </Link>
        <Link
          href="/admin/transactions/new"
          className="flex items-center justify-center gap-2 py-3 bg-neutral-800 hover:bg-neutral-750 active:bg-neutral-850 border border-neutral-700 text-emerald-400 font-semibold rounded-2xl text-xs transition-colors"
        >
          <RefreshCw className="w-4 h-4 animate-spin-slow text-emerald-400" />
          Registrar Trueque
        </Link>
      </div>

      {/* Métricas Generales */}
      <div className="px-6 pt-6 flex-1">
        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
          Estadísticas de la Red
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Métricas Reciclaje */}
          <div className="bg-neutral-950 border border-neutral-800/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">Reciclaje</span>
              <ArrowUpRight className="w-4 h-4 text-emerald-400/50" />
            </div>
            <div className="mt-3">
              <span className="text-xl font-bold text-white">{totalRecycled}</span>
              <span className="text-[10px] text-neutral-500 ml-1">kg</span>
            </div>
          </div>

          {/* Métricas Víveres */}
          <div className="bg-neutral-950 border border-neutral-800/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wide">Víveres</span>
              <ArrowDownLeft className="w-4 h-4 text-orange-400/50" />
            </div>
            <div className="mt-3">
              <span className="text-xl font-bold text-white">{totalFood}</span>
              <span className="text-[10px] text-neutral-500 ml-1">unidades</span>
            </div>
          </div>

          {/* Usuarios Activos */}
          <div className="bg-neutral-950 border border-neutral-800/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Usuarios</span>
              <Users className="w-4 h-4 text-neutral-550" />
            </div>
            <div className="mt-3">
              <span className="text-xl font-bold text-white">{totalUsers}</span>
              <span className="text-[10px] text-neutral-500 ml-1">recicladores</span>
            </div>
          </div>

          {/* Campañas Activas */}
          <div className="bg-neutral-950 border border-neutral-800/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wide">Activos</span>
              <Calendar className="w-4 h-4 text-blue-400/50" />
            </div>
            <div className="mt-3">
              <span className="text-xl font-bold text-white">{activeEvents}</span>
              <span className="text-[10px] text-neutral-500 ml-1">eventos hoy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
