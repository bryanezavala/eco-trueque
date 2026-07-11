"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import { Mail, Lock, ShieldAlert, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col min-h-screen justify-center px-6 py-12 bg-neutral-900 font-sans text-neutral-100">
      <div className="w-full max-w-sm mx-auto space-y-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-emerald-950/80 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 shadow-lg">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
            Eco-Trueque Admin
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Acceso exclusivo para el personal de administración
          </p>
        </div>

        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="p-3 text-xs bg-red-950/40 border border-red-800/40 text-red-400 rounded-xl text-center font-medium">
              {state.error}
            </div>
          )}

          {/* Indicar que es un login de administrador */}
          <input type="hidden" name="loginType" value="admin" />

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">
              Correo Institucional
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@correo.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-neutral-950 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white placeholder-neutral-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">
              Contraseña de Acceso
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 text-sm bg-neutral-950 border border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-white placeholder-neutral-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-300 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-750 text-white font-semibold rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {isPending ? "Autenticando..." : "Ingresar al Panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
