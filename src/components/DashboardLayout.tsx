"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  Ticket,
  LayoutDashboard,
  PlusCircle,
  Shield,
  LogOut,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";
import { Spinner } from "./ui/Spinner";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout, loading, isAdmin } = useAuth();
  const { showToast } = useToast();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    showToast("Sesión cerrada correctamente", "info");
  };

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["user", "admin"],
    },
    {
      name: "Mis Boletas",
      href: "/tickets",
      icon: Ticket,
      roles: ["user", "admin"],
    },
    {
      name: "Registrar Juego",
      href: "/tickets/create",
      icon: PlusCircle,
      roles: ["user", "admin"],
    },
    {
      name: "Administración",
      href: "/admin",
      icon: Shield,
      roles: ["admin"],
    },
  ];

  const filteredNavItems = navItems.filter(
    (item) => item.roles.includes("user") || (item.roles.includes("admin") && isAdmin)
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-950/70 border-r border-slate-900/60 p-6 justify-between shrink-0">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-xl text-white">
              <Ticket className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
              Mi Boleta
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href === "/tickets" &&
                  pathname.startsWith("/tickets") &&
                  pathname !== "/tickets/create") ||
                (item.href === "/admin" && pathname.startsWith("/admin"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-650/15"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="flex flex-col gap-4 border-t border-slate-900/60 pt-6">
          {loading ? (
            <div className="flex justify-center py-2">
              <Spinner size="sm" />
            </div>
          ) : (
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold shrink-0">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-200 truncate">{user?.name}</p>
                <span className="text-[10px] text-slate-450 uppercase font-semibold tracking-wider">
                  {user?.role === "admin" ? "Administrador" : "Usuario"}
                </span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/15 transition-all duration-200 w-full"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="flex md:hidden items-center justify-between px-6 py-4 bg-slate-950/70 border-b border-slate-900/60 z-20">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-xl text-white">
            <Ticket className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">Mi Boleta</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-350"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-10 flex animate-fade-in">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Menu Card */}
          <nav className="absolute right-0 top-[73px] w-64 bg-slate-950 border-l border-slate-900/60 h-[calc(100vh-73px)] p-6 flex flex-col justify-between shadow-2xl animate-slide-up z-20">
            <div className="flex flex-col gap-2">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                pathname === item.href ||
                (item.href === "/tickets" &&
                  pathname.startsWith("/tickets") &&
                  pathname !== "/tickets/create") ||
                (item.href === "/admin" && pathname.startsWith("/admin"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-650/15"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
            
            <div className="flex flex-col gap-4 border-t border-slate-900/60 pt-6">
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold shrink-0">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">{user?.name}</p>
                  <span className="text-[9px] text-slate-450 uppercase font-semibold">
                    {user?.role === "admin" ? "Administrador" : "Usuario"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-450 hover:bg-rose-950/15 transition-all w-full"
              >
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow p-6 md:p-8 lg:p-10 overflow-y-auto h-screen relative">
        {children}
      </main>
    </div>
  );
};
