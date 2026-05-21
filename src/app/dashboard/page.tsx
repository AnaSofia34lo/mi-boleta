"use client";

import React, { useEffect, useState, useMemo } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Calendar } from "@/components/Calendar";
import { Card } from "@/components/ui/Card";
import { Skeleton, CardSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { api } from "@/services/api";
import { Ticket, TicketStatus } from "@/types";
import {
  TrendingUp,
  Award,
  Clock,
  Coins,
  Calendar as CalendarIcon,
  ChevronRight,
  Ticket as TicketIcon,
} from "lucide-react";
import Link from "next/link";
import { format, parseISO, isAfter } from "date-fns";
import { es } from "date-fns/locale";

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const response = await api.get<Ticket[]>("/tickets", { pageSize: 100 });
        setTickets(response.data);
      } catch (err: any) {
        showToast("Error al cargar los datos del dashboard", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, [showToast]);

  // Compute metrics
  const metrics = useMemo(() => {
    const total = tickets.length;
    const pending = tickets.filter((t) => t.status === "Pendiente").length;
    const won = tickets.filter((t) => t.status === "Ganado").length;
    const lost = tickets.filter((t) => t.status === "Perdido").length;
    
    const spent = tickets.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    const wonAmount = tickets
      .filter((t) => t.status === "Ganado")
      .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

    return { total, pending, won, lost, spent, wonAmount };
  }, [tickets]);

  // Status distributions for chart representation
  const statusStats = useMemo(() => {
    const { total, pending, won, lost } = metrics;
    if (total === 0) return { wonPct: 0, pendingPct: 0, lostPct: 0 };
    return {
      wonPct: Math.round((won / total) * 100),
      pendingPct: Math.round((pending / total) * 100),
      lostPct: Math.round((lost / total) * 100),
    };
  }, [metrics]);

  // Game types distribution
  const gameTypeStats = useMemo(() => {
    const counts: Record<string, number> = {};
    tickets.forEach((t) => {
      counts[t.gameType] = (counts[t.gameType] || 0) + 1;
    });

    const total = tickets.length;
    return Object.entries(counts).map(([type, count]) => ({
      type,
      count,
      pct: total > 0 ? Math.round((count / total) * 105) : 0,
    })).sort((a, b) => b.count - a.count);
  }, [tickets]);

  // Near future pending tickets (upcoming draws)
  const upcomingDraws = useMemo(() => {
    const today = new Date();
    return tickets
      .filter((t) => {
        if (t.status !== "Pendiente") return false;
        try {
          return isAfter(parseISO(t.gameDate), today);
        } catch (e) {
          return false;
        }
      })
      .sort((a, b) => {
        return new Date(a.gameDate).getTime() - new Date(b.gameDate).getTime();
      })
      .slice(0, 5); // Take top 5
  }, [tickets]);

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="flex flex-col gap-8 animate-fade-in pb-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100">
                Mi Tablero
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Resumen estadístico y calendario interactivo de tus juegos
              </p>
            </div>
            <Link href="/tickets/create">
              <button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-purple-650/15 border border-purple-500/20 px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.98]">
                Registrar nuevo juego
              </button>
            </Link>
          </div>

          {/* Metric Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
            ) : (
              <>
                <Card className="flex items-center gap-4 hover:shadow-lg transition-shadow" glow>
                  <div className="p-3 bg-purple-950/40 border border-purple-500/30 text-purple-400 rounded-xl">
                    <TicketIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Juegos Registrados
                    </span>
                    <h3 className="text-2xl font-bold text-slate-100 mt-1">
                      {metrics.total}
                    </h3>
                  </div>
                </Card>

                <Card className="flex items-center gap-4 hover:shadow-lg transition-shadow">
                  <div className="p-3 bg-amber-950/40 border border-amber-500/30 text-amber-400 rounded-xl">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Pendientes
                    </span>
                    <h3 className="text-2xl font-bold text-slate-100 mt-1">
                      {metrics.pending}
                    </h3>
                  </div>
                </Card>

                <Card className="flex items-center gap-4 hover:shadow-lg transition-shadow">
                  <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-xl">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Juegos Ganados
                    </span>
                    <h3 className="text-2xl font-bold text-slate-100 mt-1">
                      {metrics.won}
                    </h3>
                  </div>
                </Card>

                <Card className="flex items-center gap-4 hover:shadow-lg transition-shadow">
                  <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 text-indigo-400 rounded-xl">
                    <Coins className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Total Invertido
                    </span>
                    <h3 className="text-2xl font-bold text-slate-100 mt-1">
                      ${metrics.spent.toLocaleString()}
                    </h3>
                  </div>
                </Card>
              </>
            )}
          </div>

          {/* Interactive Calendar (Elemento diferenciador) */}
          {loading ? (
            <div className="h-80 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col gap-4 animate-pulse">
              <Skeleton className="h-6 w-48" />
              <div className="grid grid-cols-7 gap-2 flex-grow">
                {Array.from({ length: 28 }).map((_, i) => (
                  <Skeleton key={i} className="h-full w-full" />
                ))}
              </div>
            </div>
          ) : (
            <Calendar tickets={tickets} />
          )}

          {/* Statistics and Upcoming Draws Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Visual Statistics */}
            <Card glow>
              <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide mb-6">
                Estadísticas de Acierto
              </h2>
              
              {loading ? (
                <div className="flex flex-col gap-4">
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                </div>
              ) : tickets.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-center">
                  <TrendingUp className="w-10 h-10 mb-2 text-slate-650" />
                  <p className="text-sm">Registra juegos para ver tus estadísticas.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Status Progress bars */}
                  <div className="flex flex-col gap-4">
                    <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider">
                      Distribución por Estado
                    </h3>
                    
                    {/* Ganados */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Ganados ({metrics.won})</span>
                        <span className="text-emerald-400">{statusStats.wonPct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                          style={{ width: `${statusStats.wonPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Pendientes */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Pendientes ({metrics.pending})</span>
                        <span className="text-amber-400">{statusStats.pendingPct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                          style={{ width: `${statusStats.pendingPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Perdidos */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Perdidos ({metrics.lost})</span>
                        <span className="text-rose-400">{statusStats.lostPct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 to-red-500 rounded-full"
                          style={{ width: `${statusStats.lostPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Game type count statistics */}
                  <div className="flex flex-col gap-4 border-t border-slate-800/80 pt-6">
                    <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider">
                      Juegos por Categoría
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {gameTypeStats.slice(0, 4).map((item) => (
                        <div key={item.type} className="p-3.5 bg-slate-950/40 border border-slate-900/60 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                              {item.type}
                            </p>
                            <p className="text-xl font-bold text-slate-100 mt-1">
                              {item.count}
                            </p>
                          </div>
                          <span className="text-xs text-purple-400 font-semibold bg-purple-950/20 px-2.5 py-1 rounded-lg border border-purple-900/30">
                            {item.pct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Upcoming draw tickets list */}
            <Card>
              <div className="flex items-center justify-between mb-6 border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">
                  Próximos Sorteos
                </h2>
                <Link
                  href="/tickets?status=Pendiente"
                  className="text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
                >
                  Ver todos
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : upcomingDraws.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-center">
                  <CalendarIcon className="w-10 h-10 mb-2 text-slate-650" />
                  <p className="text-sm">No tienes sorteos programados a futuro.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {upcomingDraws.map((ticket) => (
                    <Link
                      key={ticket.id}
                      href={`/tickets/${ticket.id}`}
                      className="flex items-center justify-between p-3.5 bg-slate-950/20 border border-slate-900 hover:border-purple-500/20 rounded-xl transition-all hover:bg-slate-950/40 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-950/40 border border-purple-900/30 text-purple-400 rounded-lg group-hover:text-purple-300">
                          <TicketIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200 group-hover:text-purple-300 transition-colors">
                            {ticket.title}
                          </p>
                          <span className="text-[10px] text-slate-450 uppercase font-semibold">
                            {ticket.gameType} {ticket.gameNumber ? `· N° ${ticket.gameNumber}` : ""}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-300">
                          {format(parseISO(ticket.gameDate), "d 'de' MMM", { locale: es })}
                        </p>
                        <span className="text-[10px] text-slate-450">
                          {format(parseISO(ticket.gameDate), "h:mm a")}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
