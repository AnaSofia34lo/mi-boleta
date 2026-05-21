"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AdminRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { StatusBadge, GameTypeBadge } from "@/components/ui/Badge";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { TicketHttpError } from "@/components/tickets/TicketHttpError";
import { useToast } from "@/context/ToastContext";
import { adminService } from "@/services/admin";
import { ApiError } from "@/services/api";
import { Ticket } from "@/types";
import {
  GAME_TYPE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/lib/ticketConstants";
import {
  Search,
  Shield,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  Calendar,
  Hash,
  Ticket as TicketIcon,
  AlertCircle,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

const PAGE_SIZE = 50;

export default function AdminPage() {
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [httpError, setHttpError] = useState<{ status: number; message: string } | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [gameType, setGameType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setHttpError(null);
    try {
      const response = await adminService.getTickets({
        q: search.trim() || undefined,
        status: status || undefined,
        gameType: gameType || undefined,
        page,
        pageSize: PAGE_SIZE,
      });
      setTickets(response.data);
      if (response.meta) {
        setTotalPages(response.meta.totalPages);
        setTotalItems(response.meta.total);
      } else {
        setTotalPages(1);
        setTotalItems(response.data.length);
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setHttpError({ status: err.status, message: err.message });
        if (err.status === 400) {
          showToast(err.message, "error");
        } else if (err.status !== 403) {
          showToast(err.message, "error");
        }
      } else {
        const message =
          err instanceof Error ? err.message : "Error al cargar los registros";
        setHttpError({ status: 500, message });
        showToast(message, "error");
      }
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, gameType, page, showToast]);

  useEffect(() => {
    setPage(1);
  }, [search, status, gameType]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const hasActiveFilters = Boolean(search.trim() || status || gameType);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setGameType("");
  };

  const rangeStart = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, totalItems);

  return (
    <AdminRoute>
      <DashboardLayout>
        <div className="flex flex-col gap-6 animate-fade-in pb-12 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2.5">
                <Shield className="w-8 h-8 text-indigo-400" />
                Administración
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Consulta y filtra todos los juegos registrados por los usuarios
              </p>
            </div>
            {!loading && !httpError && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-sm">
                <TicketIcon className="w-4 h-4 text-indigo-400" />
                <span className="text-slate-300">
                  <span className="font-bold text-indigo-300">{totalItems}</span> registros
                  {hasActiveFilters ? " (filtrados)" : " en total"}
                </span>
              </div>
            )}
          </div>

          {/* Filters */}
          <Card className="p-4 md:p-5" glow>
            <p className="text-xs font-semibold text-slate-450 uppercase tracking-wider mb-3">
              Filtros y búsqueda
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Nombre, número, dueño o email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                helperText="Busca por título, número jugado, nombre o correo del dueño"
              />
              <Select
                options={GAME_TYPE_FILTER_OPTIONS}
                value={gameType}
                onChange={(e) => setGameType(e.target.value)}
                aria-label="Filtrar por tipo de juego"
              />
              <Select
                options={STATUS_FILTER_OPTIONS}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filtrar por estado"
              />
            </div>
            {hasActiveFilters && (
              <div className="mt-3 flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              </div>
            )}
          </Card>

          {/* Content */}
          {httpError && httpError.status === 403 ? (
            <TicketHttpError status={403} message={httpError.message} />
          ) : httpError && httpError.status !== 403 ? (
            <Card className="p-8 text-center" glow>
              <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <p className="text-sm text-slate-300">{httpError.message}</p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={fetchTickets}>
                Reintentar
              </Button>
            </Card>
          ) : loading ? (
            <Card className="overflow-hidden p-0" glow>
              {Array.from({ length: 6 }).map((_, i) => (
                <TableRowSkeleton key={i} />
              ))}
            </Card>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 bg-slate-900/20 border border-slate-800/80 rounded-2xl min-h-[280px]">
              <TicketIcon className="w-14 h-14 text-slate-700 mb-4 stroke-1" />
              <h3 className="text-lg font-bold text-slate-350">Sin resultados</h3>
              <p className="text-slate-450 text-sm max-w-md mt-1">
                {hasActiveFilters
                  ? "No hay boletas que coincidan con los filtros aplicados. Prueba otros criterios."
                  : "Aún no hay boletas registradas en el sistema."}
              </p>
              {hasActiveFilters && (
                <Button variant="secondary" size="sm" className="mt-4" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <Card className="hidden lg:block overflow-hidden p-0" glow>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                        <th className="px-5 py-3.5">Sorteo / Boleta</th>
                        <th className="px-5 py-3.5">Dueño</th>
                        <th className="px-5 py-3.5">Tipo</th>
                        <th className="px-5 py-3.5">Número</th>
                        <th className="px-5 py-3.5">Fecha sorteo</th>
                        <th className="px-5 py-3.5">Estado</th>
                        <th className="px-5 py-3.5 text-right">Monto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850/80">
                      {tickets.map((ticket) => (
                        <tr
                          key={ticket.id}
                          className="hover:bg-slate-900/40 transition-colors"
                        >
                          <td className="px-5 py-4">
                            <span className="font-semibold text-slate-100 line-clamp-1">
                              {ticket.title}
                            </span>
                            {ticket.place && (
                              <span className="block text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                                {ticket.place}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            {ticket.owner ? (
                              <div>
                                <span className="flex items-center gap-1.5 text-slate-200 font-medium">
                                  <User className="w-3 h-3 text-indigo-400 shrink-0" />
                                  {ticket.owner.name}
                                </span>
                                <span className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                                  <Mail className="w-3 h-3 shrink-0" />
                                  {ticket.owner.email}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <GameTypeBadge type={ticket.gameType} />
                          </td>
                          <td className="px-5 py-4 font-mono text-xs text-slate-300">
                            {ticket.gameNumber || "—"}
                          </td>
                          <td className="px-5 py-4 text-slate-350 whitespace-nowrap">
                            {format(parseISO(ticket.gameDate), "dd MMM yyyy", {
                              locale: es,
                            })}
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={ticket.status} />
                          </td>
                          <td className="px-5 py-4 text-right font-semibold text-purple-300">
                            {ticket.amount != null
                              ? `$${Number(ticket.amount).toLocaleString()}`
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Mobile / tablet cards */}
              <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tickets.map((ticket) => (
                  <Card key={ticket.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <GameTypeBadge type={ticket.gameType} />
                      <StatusBadge status={ticket.status} />
                    </div>
                    <h3 className="font-bold text-slate-100 line-clamp-2">{ticket.title}</h3>
                    {ticket.owner && (
                      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-850 text-xs">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Dueño
                        </p>
                        <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-indigo-400" />
                          {ticket.owner.name}
                        </p>
                        <p className="text-slate-450 mt-0.5 flex items-center gap-1.5 truncate">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          {ticket.owner.email}
                        </p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                      {ticket.gameNumber && (
                        <span className="flex items-center gap-1">
                          <Hash className="w-3.5 h-3.5 text-purple-400" />
                          {ticket.gameNumber}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        {format(parseISO(ticket.gameDate), "PP", { locale: es })}
                      </span>
                    </div>
                    {ticket.amount != null && (
                      <p className="text-sm font-bold text-purple-300">
                        ${Number(ticket.amount).toLocaleString()}
                      </p>
                    )}
                  </Card>
                ))}
              </div>

              {/* Pagination — siempre visible si hay datos */}
              {totalItems > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-900 pt-5">
                  <span className="text-xs text-slate-400 text-center sm:text-left">
                    Mostrando{" "}
                    <span className="font-semibold text-slate-200">
                      {rangeStart}–{rangeEnd}
                    </span>{" "}
                    de <span className="font-semibold text-indigo-300">{totalItems}</span>{" "}
                    registros · Página{" "}
                    <span className="font-semibold text-slate-200">{page}</span> de{" "}
                    <span className="font-semibold text-slate-200">{totalPages}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      leftIcon={<ChevronLeft className="w-4 h-4" />}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      rightIcon={<ChevronRight className="w-4 h-4" />}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DashboardLayout>
    </AdminRoute>
  );
}
