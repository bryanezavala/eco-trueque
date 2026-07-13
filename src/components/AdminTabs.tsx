"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Calendar, History, Gift } from "lucide-react";

export default function AdminTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: ShieldCheck,
      isActive: pathname === "/admin",
    },
    {
      name: "Campañas",
      href: "/admin/events",
      icon: Calendar,
      isActive: pathname.startsWith("/admin/events"),
    },
    {
      name: "Historial",
      href: "/admin/transactions",
      icon: History,
      isActive: pathname.startsWith("/admin/transactions"),
    },
    {
      name: "Canjes",
      href: "/admin/redemptions",
      icon: Gift,
      isActive: pathname.startsWith("/admin/redemptions"),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-neutral-950/95 backdrop-blur-md border-t border-neutral-800/80 px-6 py-2 z-50 shadow-lg">
      <div className="flex justify-around items-center h-12">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-355 ${
                tab.isActive
                  ? "text-emerald-450 scale-105"
                  : "text-neutral-500 hover:text-neutral-350"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform ${tab.isActive ? "stroke-[2.5]" : "stroke-[2]"}`} />
              <span className="text-[10px] font-semibold mt-1 tracking-wide">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
