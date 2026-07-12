import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewTransactionForm from "@/components/NewTransactionForm";

export const dynamic = "force-dynamic";

export default async function NewTransactionPage() {
  // 1. Obtener eventos activos
  const activeEventsResult = await db.execute(`
    SELECT barter_event_id, location, event_date 
    FROM barter_event 
    WHERE status = 'active'
    ORDER BY event_date ASC
  `);
  
  const events = activeEventsResult.rows.map((row) => ({
    barter_event_id: Number(row.barter_event_id),
    location: row.location as string,
    event_date: row.event_date as string,
  }));

  // 2. Obtener usuarios recicladores (role = 'user')
  const usersResult = await db.execute(`
    SELECT user_id, name, email 
    FROM user 
    WHERE role = 'user' 
    ORDER BY name ASC
  `);

  const users = usersResult.rows.map((row) => ({
    user_id: Number(row.user_id),
    name: row.name as string,
    email: row.email as string,
  }));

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
          <h1 className="text-base font-bold text-white">Registrar Trueque</h1>
          <p className="text-[10px] text-neutral-500">Operaciones In Situ (Evento Activo)</p>
        </div>
      </header>

      {/* Formulario */}
      <div className="px-6 pt-6 max-w-sm mx-auto w-full">
        <NewTransactionForm users={users} events={events} />
      </div>
    </div>
  );
}
