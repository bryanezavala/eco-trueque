"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, History, Award } from "lucide-react";

export default function BottomNavigation() {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Eventos",
      href: "/",
      icon: Calendar,
      isActive: (path: string) => path === "/" || path.startsWith("/events"),
    },
    {
      name: "Premios",
      href: "/rewards",
      icon: Award,
      isActive: (path: string) => path === "/rewards",
    },
    {
      name: "Mis Trueques",
      href: "/dashboard",
      icon: History,
      isActive: (path: string) => path === "/dashboard",
    },
  ];

  // Ocultar la navegación inferior en páginas de login, registro y de administración
  const hideNav = pathname.startsWith("/admin") || pathname === "/login" || pathname === "/register";
  if (hideNav) return null;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 px-6 py-2 z-50 shadow-lg">
      <div className="flex justify-around items-center h-12">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive(pathname);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-300 rounded-xl ${
                active
                  ? "text-emerald-600 dark:text-emerald-400 scale-105"
                  : "text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform ${active ? "stroke-[2.5]" : "stroke-[2]"}`} />
              <span className="text-[10px] font-medium mt-1 tracking-wide">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
