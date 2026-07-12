import { db } from "@/lib/db";
import Link from "next/link";
import AdminTabs from "@/components/AdminTabs";
import DeleteButton from "@/components/DeleteButton";
import { deleteTransactionAction } from "@/app/actions/admin";
import { ShieldCheck, LogOut, Search, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; page?: string }>;
}) {
  const params = await searchParams;
  const searchEmail = params.email || "";
  const page = Number(params.page) || 1;
  const limit = 5;
  const offset = (page - 1) * limit;

  // 1. Obtener total de registros para paginación
  let countSql = 'SELECT COUNT(t.transaction_id) as count FROM "transaction" t JOIN user u ON t.user_id = u.user_id';
  const countArgs: any[] = [];
  if (searchEmail) {
    countSql += " WHERE u.email LIKE ?";
    countArgs.push(`%${searchEmail}%`);
  }

  const countResult = await db.execute({ sql: countSql, args: countArgs });
  const totalRecords = Number(countResult.rows[0]?.count || 0);
  const totalPages = Math.ceil(totalRecords / limit) || 1;

  // 2. Obtener transacciones de la página actual
  let selectSql = `
    SELECT 
      t.transaction_id,
      t.created_at,
      u.name as user_name,
      u.email as user_email,
      e.location as event_location
    FROM "transaction" t
    JOIN user u ON t.user_id = u.user_id
    JOIN barter_event e ON t.barter_event_id = e.barter_event_id
  `;
  const selectArgs: any[] = [];
  if (searchEmail) {
    selectSql += " WHERE u.email LIKE ?";
    selectArgs.push(`%${searchEmail}%`);
  }
  selectSql += " ORDER BY t.created_at DESC LIMIT ? OFFSET ?";
  selectArgs.push(limit, offset);

  const txResult = await db.execute({ sql: selectSql, args: selectArgs });
  const transactionsRaw = txResult.rows;

  // 3. Obtener detalles solo de las transacciones cargadas en la página (evita consultas N+1)
  const txDetailsMap: Record<number, { given: string[]; received: string[] }> = {};
  
  if (transactionsRaw.length > 0) {
    const txIds = transactionsRaw.map((t) => Number(t.transaction_id));
    const placeholders = txIds.map(() => "?").join(",");
    
    const txDetailsResult = await db.execute({
      sql: `
        SELECT 
          td.transaction_id,
          td.quantity,
          td.action,
          c.name,
          c.unit
        FROM "transaction_detail" td
        JOIN event_catalog c ON td.event_catalog_id = c.event_catalog_id
        WHERE td.transaction_id IN (${placeholders})
      `,
      args: txIds,
    });

    for (const row of txDetailsResult.rows) {
      const txId = Number(row.transaction_id);
      const qty = Number(row.quantity);
      const action = row.action as string;
      const name = row.name as string;
      const unit = row.unit as string;

      if (!txDetailsMap[txId]) {
        txDetailsMap[txId] = { given: [], received: [] };
      }

      const detailStr = `${qty} ${unit} ${name}`;
      if (action === "given") {
        txDetailsMap[txId].given.push(detailStr);
      } else {
        txDetailsMap[txId].received.push(detailStr);
      }
    }
  }

  const transactions = transactionsRaw.map((row) => {
    const txId = Number(row.transaction_id);
    return {
      transaction_id: txId,
      created_at: row.created_at as string,
      user_name: row.user_name as string,
      user_email: row.user_email as string,
      event_location: row.event_location as string,
      summary: txDetailsMap[txId] || { given: [], received: [] },
    };
  });

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-24">
      {/* Cabecera Admin */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-950/50 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Historial</h1>
            <p className="text-[10px] text-neutral-500">Listado de Trueques</p>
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

      {/* Buscador por Correo */}
      <div className="px-6 pt-6">
        <form method="GET" action="/admin/transactions" className="relative flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="email"
              name="email"
              defaultValue={searchEmail}
              placeholder="Buscar por correo del reciclador"
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-neutral-950 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white placeholder-neutral-600 font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-neutral-800 border border-neutral-700 hover:bg-neutral-750 text-xs font-semibold rounded-xl text-emerald-400 transition-colors"
          >
            Buscar
          </button>
        </form>
      </div>

      {/* Listado de Transacciones */}
      <div className="px-6 pt-4 flex-1 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
            Listado de Trueques
          </h3>
          <span className="text-[10px] font-bold text-neutral-650">Total: {totalRecords}</span>
        </div>

        <div className="space-y-3">
          {transactions.length === 0 ? (
            <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-6 text-center text-xs text-neutral-550">
              No se encontraron registros de trueque.
            </div>
          ) : (
            transactions.map((tx) => {
              const dateStr = new Date(tx.created_at).toLocaleDateString("es-PE", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={tx.transaction_id}
                  className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 relative overflow-hidden shadow-sm animate-fade-in"
                >
                  {/* Cabecera */}
                  <div className="flex justify-between items-start border-b border-neutral-900 pb-2">
                    <div>
                      <h5 className="text-xs font-bold text-white leading-tight">{tx.user_name}</h5>
                      <span className="text-[9px] text-neutral-500 block truncate max-w-[190px]">{tx.user_email}</span>
                      <p className="text-[9px] text-neutral-450 leading-none mt-1.5 flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5" />
                        {tx.event_location.split(",")[0]}
                      </p>
                    </div>

                    <span className="text-[9px] font-semibold text-neutral-500 whitespace-nowrap mr-8">
                      {dateStr}
                    </span>

                    <DeleteButton
                      action={deleteTransactionAction.bind(null, tx.transaction_id)}
                      confirmMessage="¿Está seguro de anular y eliminar este trueque?"
                      className="p-1.5 hover:bg-neutral-850 text-neutral-500 hover:text-red-400 rounded-lg transition-colors absolute top-3 right-3"
                      title="Eliminar Registro de Trueque"
                    />
                  </div>

                  {/* Resumen */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] leading-tight">
                    <div>
                      <span className="text-emerald-500 font-bold block mb-0.5">Entregó:</span>
                      <ul className="text-neutral-400 list-disc list-inside space-y-0.5">
                        {tx.summary.given.map((item, idx) => (
                          <li key={idx} className="truncate">{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="text-orange-500 font-bold block mb-0.5">Recibió:</span>
                      <ul className="text-neutral-400 list-disc list-inside space-y-0.5">
                        {tx.summary.received.map((item, idx) => (
                          <li key={idx} className="truncate">{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="px-6 pt-6 flex items-center justify-between">
          <Link
            href={`/admin/transactions?page=${page - 1}${searchEmail ? `&email=${searchEmail}` : ""}`}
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
            href={`/admin/transactions?page=${page + 1}${searchEmail ? `&email=${searchEmail}` : ""}`}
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
