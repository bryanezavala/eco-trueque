"use client";

import { useActionState, useState } from "react";
import { createTransactionAction } from "@/app/actions/admin";
import { User, Calendar, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface UserRow {
  user_id: number;
  name: string;
  email: string;
}

interface EventRow {
  barter_event_id: number;
  location: string;
  event_date: string;
}

interface NewTransactionFormProps {
  users: UserRow[];
  events: EventRow[];
}

export default function NewTransactionForm({ users, events }: NewTransactionFormProps) {
  const [state, formAction, isPending] = useActionState(createTransactionAction, null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Filtrado de usuarios basado en tokens de búsqueda (tipeando: "bryan zava" coincide con "Bryan Edmundo Zavala Valdivia")
  const filteredUsers = users.filter((u) => {
    if (!searchTerm || (selectedUser && selectedUser.name === searchTerm)) return true;
    const searchTokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
    const fullNameAndEmail = `${u.name} ${u.email}`.toLowerCase();
    return searchTokens.every((token) => fullNameAndEmail.includes(token));
  });

  const handleSelectUser = (user: UserRow) => {
    setSelectedUser(user);
    setSearchTerm(user.name);
    setShowDropdown(false);
  };

  const recyclables = [
    { name: "Plástico PET", unit: "kg" },
    { name: "Papel y Cartón", unit: "kg" },
    { name: "Vidrio (Botellas)", unit: "kg" },
    { name: "Latas de Aluminio", unit: "kg" },
  ];

  const foods = [
    { name: "Arroz Extra", unit: "kg" },
    { name: "Azúcar Rubia", unit: "kg" },
    { name: "Papel Higiénico", unit: "unidad" },
    { name: "Fideos", unit: "paquete" },
    { name: "Aceite Vegetal", unit: "botella" },
    { name: "Atún", unit: "lata" },
    { name: "Leche Evaporada", unit: "lata" },
    { name: "Lentejas", unit: "kg" },
  ];

  return (
    <form action={formAction} className="space-y-6 max-w-md mx-auto">
      {state?.error && (
        <div className="p-3 text-xs bg-red-950/40 border border-red-800/40 text-red-400 rounded-xl text-center font-medium">
          {state.error}
        </div>
      )}

      {/* Selector de Evento Activo */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-neutral-300">
          Seleccionar Campaña / Evento Activo
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-550 pointer-events-none">
            <Calendar className="w-4 h-4" />
          </span>
          <select
            id="barter_event_id"
            name="barter_event_id"
            required
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white appearance-none"
          >
            <option value="">-- Seleccionar campaña activa --</option>
            {events.map((e) => (
              <option key={e.barter_event_id} value={e.barter_event_id}>
                {e.location.split(",")[0]} - {e.event_date}
              </option>
            ))}
          </select>
        </div>
        {events.length === 0 && (
          <p className="text-[10px] text-red-400 mt-1">
            * No hay campañas activas hoy. Cambia el estado de un evento a "Activo hoy" en el panel.
          </p>
        )}
      </div>

      {/* Selector de Usuario Reciclador Buscable */}
      <div className="space-y-1 relative">
        <label className="text-xs font-semibold text-neutral-300">
          Seleccionar Usuario / Reciclador
        </label>
        <div className="relative z-10">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500 pointer-events-none">
            <User className="w-4 h-4" />
          </span>
          <input
            type="text"
            required
            placeholder="Buscar por nombre o correo (ej: bryan zava)"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedUser(null);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white placeholder-neutral-600"
          />
          {/* Campo de ID oculto para enviar al Server Action */}
          <input type="hidden" name="user_id" value={selectedUser ? selectedUser.user_id : ""} />
        </div>

        {/* Dropdown de sugerencias */}
        {showDropdown && (
          <>
            {/* Backdrop invisible para cerrar el menú haciendo clic afuera */}
            <div className="fixed inset-0 z-20" onClick={() => setShowDropdown(false)} />
            <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl z-30">
              {filteredUsers.length === 0 ? (
                <div className="px-4 py-3 text-xs text-neutral-500 italic">
                  No se encontraron usuarios
                </div>
              ) : (
                filteredUsers.map((u) => (
                  <button
                    key={u.user_id}
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className="w-full text-left px-4 py-2 hover:bg-neutral-800 text-xs transition-colors border-b border-neutral-800/50 last:border-0"
                  >
                    <div className="font-semibold text-white">{u.name}</div>
                    <div className="text-[10px] text-neutral-450 mt-0.5">{u.email}</div>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Sección Materiales Recibidos */}
      <div className="space-y-3 bg-neutral-950 border border-neutral-800/80 rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-1.5 border-b border-neutral-800 pb-2 text-emerald-400">
          <ArrowUpRight className="w-4 h-4" />
          <h3 className="text-xs font-bold uppercase tracking-wider">Reciclaje Entregado (Por el Usuario)</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {recyclables.map((item) => (
            <div key={item.name} className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">
                {item.name} ({item.unit})
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                name={`qty_${item.name.replace(/\s+/g, "_")}`}
                className="w-full px-3 py-1.5 text-xs bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Sección Alimentos Entregados */}
      <div className="space-y-3 bg-neutral-955 border border-neutral-800/80 rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-1.5 border-b border-neutral-800 pb-2 text-orange-400">
          <ArrowDownLeft className="w-4 h-4" />
          <h3 className="text-xs font-bold uppercase tracking-wider">Víveres Entregados (A cambio)</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {foods.map((item) => (
            <div key={item.name} className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">
                {item.name} ({item.unit})
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0"
                name={`qty_${item.name.replace(/\s+/g, "_")}`}
                className="w-full px-3 py-1.5 text-xs bg-neutral-900 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending || events.length === 0}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        {isPending ? "Registrando trueque..." : "Registrar Trueque"}
      </button>
    </form>
  );
}
