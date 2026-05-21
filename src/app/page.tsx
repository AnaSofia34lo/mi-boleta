"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Ticket, Calendar, Award, ShieldAlert, ArrowRight } from "lucide-react";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-t-purple-500 border-2 border-transparent animate-spin mb-4" />
          <p className="text-slate-400">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Navbar */}
      <header className="px-6 py-5 border-b border-slate-900/60 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-xl text-white">
            <Ticket className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
            Mi Boleta
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Iniciar Sesión
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex items-center max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6 text-center md:text-left">
            <span className="self-center md:self-start px-3 py-1 bg-purple-950/40 border border-purple-500/30 rounded-full text-xs font-semibold text-purple-300">
              ¿Y si sí me lo gané?
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Organiza tus sorteos en{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                un solo lugar
              </span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed">
              No olvides qué número jugaste, cuándo es el sorteo o dónde compraste la boleta. Haz un seguimiento inteligente y entérate si ganaste de inmediato.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-2">
              <Link href="/register">
                <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Comenzar Gratis
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg">
                  Acceder a mi cuenta
                </Button>
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col gap-3">
              <div className="p-3 bg-purple-950/30 border border-purple-500/20 text-purple-400 w-fit rounded-xl">
                <Ticket className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">Registro Completo</h3>
              <p className="text-slate-450 text-xs leading-relaxed">
                Guarda el nombre del sorteo, número, valor apostado, lugar y notas adicionales.
              </p>
            </div>

            <div className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col gap-3">
              <div className="p-3 bg-indigo-950/30 border border-indigo-500/20 text-indigo-400 w-fit rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">Calendario Visual</h3>
              <p className="text-slate-450 text-xs leading-relaxed">
                Visualiza las fechas de juego y recibe notificaciones dinámicas de sorteos cercanos.
              </p>
            </div>

            <div className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col gap-3">
              <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-450 w-fit rounded-xl">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">Seguimiento de Premios</h3>
              <p className="text-slate-450 text-xs leading-relaxed">
                Controla el estado de tus juegos (Pendientes, Ganados, Perdidos) y tus ganancias.
              </p>
            </div>

            <div className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col gap-3">
              <div className="p-3 bg-rose-950/30 border border-rose-500/20 text-rose-450 w-fit rounded-xl">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">Panel de Control</h3>
              <p className="text-slate-450 text-xs leading-relaxed">
                Consulta estadísticas de tus aciertos y administra tus tickets de forma segura.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 border-t border-slate-900/60 max-w-7xl mx-auto w-full text-center text-xs text-slate-500">
        <p>© 2026 Mi Boleta. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
