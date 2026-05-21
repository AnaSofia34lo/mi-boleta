"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { StatusBadge, GameTypeBadge } from "@/components/ui/Badge";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { ConfirmationModal } from "@/components/ui/Modal";
import { useToast } from "@/context/ToastContext";
import { api } from "@/services/api";
import { Ticket, GameType, TicketStatus } from "@/types";
import {
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Ticket as TicketIcon,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
} from "lucide-react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export default function TicketsList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [gameType, setGameType] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 12; // 12 items per page grid

  // Delete State
  const [ticketToDelete, setTicketToDelete] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<Ticket[]>("/tickets", {
        q: search || undefined,
        status: status || undefined,
        gameType: gameType || undefined,
        page,
        pageSize,
      });

      setTickets(response.data);
      if (response.meta) {
        setTotalPages(response.meta.totalPages);
        setTotalItems(response.meta.total);
      }
    } catch (err: any) {
      showToast("Error al cargar los tickets", "error");
    } finally {
      setLoading(false);
    }
  }, [search, status, gameType, page, showToast]);

  useEffect(() => {
    // Reset page to 1 when filters change
    setPage(1);
  }, [search, status, gameType]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleDeleteClick = (id: string) => {
    setTicketToDelete(id);
  };

  const confirmDelete = async () => {
    if (!ticketToDelete) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/tickets/${ticketToDelete}`);
      showToast("Juego eliminado correctamente", "success");
      setTicketToDelete(null);
      // Refresh list
      fetchTickets();
    } catch (err: any) {
      showToast(err.message || "Error al eliminar el juego", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const gameTypeOptions = [
    { value: "", label: "Todas las categorías" },
    { value: "Lotería", label: "Lotería" },
    { value: "Rifa", label: "Rifa" },
    { value: "Sorteo", label: "Sorteo" },
    { value: "Boleta", label: "Boleta" },
    { value: "Juego ocasional", label: "Juego ocasional" },
  ];

  const statusOptions = [
    { value: "", label: "Todos los estados" },
    { value: "Pendiente", label: "Pendiente" },
    { value: "Ganado", label: "Ganado" },
    { value: "Perdido", label: "Perdido" },
  ];

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="flex flex-col gap-6 animate-fade-in pb-12">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100">
                Mis Boletas y Sorteos
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Visualiza y administra todos tus juegos registrados
              </p>
            </div>
            <Link href="/tickets/create">
              <Button size="md" leftIcon={<Plus className="w-4 h-4" />}>
                Registrar Juego
              </Button>
            </Link>
          </div>

          {/* Filters Bar */}
          <Card className="p-4" glow>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Buscar por nombre o número..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
              <Select
                options={gameTypeOptions}
                value={gameType}
                onChange={(e) => setGameType(e.target.value)}
              />
              <Select
                options={statusOptions}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              />
            </div>
          </Card>

          {/* Tickets Grid / Table */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col gap-3 animate-pulse">
                  <div className="flex justify-between">
                    <div className="h-4 w-28 bg-slate-800 rounded" />
                    <div className="h-4 w-16 bg-slate-800 rounded" />
                  </div>
                  <div className="h-6 w-3/4 bg-slate-800 rounded mt-2" />
                  <div className="h-3 w-1/2 bg-slate-800 rounded" />
                  <div className="h-4 w-1/3 bg-slate-800 rounded mt-4" />
                </div>
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 bg-slate-900/20 border border-slate-800/80 rounded-2xl min-h-[350px]">
              <TicketIcon className="w-16 h-16 text-slate-700 mb-4 stroke-1 animate-pulse-slow" />
              <h3 className="text-lg font-bold text-slate-350">Ningún juego registrado</h3>
              <p className="text-slate-450 text-sm max-w-sm mt-1">
                No se encontraron boletas con los filtros aplicados. Registra tu primer sorteo para comenzar.
              </p>
              <Link href="/tickets/create" className="mt-5">
                <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Registrar mi primer boleta
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tickets.map((ticket) => (
                  <Card
                    key={ticket.id}
                    className="flex flex-col justify-between hoverable group"
                  >
                    <div>
                      {/* Top Header Card */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <GameTypeBadge type={ticket.gameType} />
                        <StatusBadge status={ticket.status} />
                      </div>

                      {/* Title */}
                      <Link href={`/tickets/${ticket.id}`} className="block">
                        <h3 className="text-base font-bold text-slate-100 group-hover:text-purple-400 transition-colors line-clamp-1">
                          {ticket.title}
                        </h3>
                      </Link>

                      {/* Game Number */}
                      {ticket.gameNumber && (
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                            Nro Jugado:
                          </span>
                          <span className="font-mono text-xs text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                            {ticket.gameNumber}
                          </span>
                        </div>
                      )}

                      {/* Date & Location */}
                      <div className="mt-4 flex flex-col gap-2 border-t border-slate-850 pt-3 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-purple-400" />
                          <span>
                            {format(parseISO(ticket.gameDate), "PPP", { locale: es })}
                          </span>
                        </div>
                        {ticket.place && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="truncate">{ticket.place}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Actions and Value */}
                    <div className="mt-6 flex items-center justify-between border-t border-slate-850 pt-3">
                      <div>
                        {ticket.amount ? (
                          <>
                            <span className="text-[10px] text-slate-450 uppercase font-semibold block">
                              Apostado
                            </span>
                            <span className="text-sm font-bold text-purple-300">
                              ${Number(ticket.amount).toLocaleString()}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Sin valor</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <Link href={`/tickets/${ticket.id}`}>
                          <button
                            title="Ver detalles"
                            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </Link>
                        <Link href={`/tickets/${ticket.id}/edit`}>
                          <button
                            title="Editar boleta"
                            className="p-2 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-950/20 transition-all"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(ticket.id)}
                          title="Eliminar boleta"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-450 hover:bg-rose-950/20 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between border-t border-slate-900 pt-5">
                  <span className="text-xs text-slate-400">
                    Mostrando página <span className="font-semibold text-slate-200">{page}</span> de{" "}
                    <span className="font-semibold text-slate-200">{totalPages}</span> ({totalItems} juegos)
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                      disabled={page === 1}
                      leftIcon={<ChevronLeft className="w-4 h-4" />}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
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

          {/* Delete Confirmation Modal */}
          <ConfirmationModal
            isOpen={!!ticketToDelete}
            onClose={() => setTicketToDelete(null)}
            onConfirm={confirmDelete}
            title="¿Eliminar boleta?"
            message="Esta acción no se puede deshacer. El registro del juego y sus datos serán eliminados permanentemente de tu cuenta."
            loading={deleteLoading}
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
