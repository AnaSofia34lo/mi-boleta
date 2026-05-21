"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge, GameTypeBadge } from "@/components/ui/Badge";
import { ConfirmationModal } from "@/components/ui/Modal";
import { TicketHttpError } from "@/components/tickets/TicketHttpError";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { ticketService } from "@/services/tickets";
import { Ticket } from "@/types";
import { ApiError } from "@/services/api";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Calendar,
  MapPin,
  Hash,
  DollarSign,
  FileText,
  Clock,
} from "lucide-react";

export default function TicketDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const { showToast } = useToast();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [httpError, setHttpError] = useState<{ status: number; message: string } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTicket = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setHttpError(null);
    try {
      const response = await ticketService.getById(id);
      setTicket(response.data);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setHttpError({ status: err.status, message: err.message });
        if (err.status !== 404 && err.status !== 403) {
          showToast(err.message, "error");
        }
      } else {
        setHttpError({
          status: 500,
          message: err instanceof Error ? err.message : "Error al cargar la boleta",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const confirmDelete = async () => {
    if (!id) return;
    setDeleteLoading(true);
    try {
      await ticketService.delete(id);
      showToast("Juego eliminado correctamente", "success");
      router.push("/tickets");
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Error al eliminar";
      showToast(message, "error");
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-3xl mx-auto flex flex-col gap-6 animate-fade-in pb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/tickets"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                aria-label="Volver"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100">
                  Detalle del juego
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Información completa de tu boleta o sorteo
                </p>
              </div>
            </div>

            {ticket && (
              <div className="flex items-center gap-2 sm:justify-end">
                <Link href={`/tickets/${id}/edit`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Edit2 className="w-4 h-4" />}
                  >
                    Editar
                  </Button>
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  onClick={() => setDeleteOpen(true)}
                >
                  Eliminar
                </Button>
              </div>
            )}
          </div>

          {loading ? (
            <Card className="p-12 flex flex-col items-center justify-center min-h-[320px]" glow>
              <Spinner size="lg" />
              <p className="mt-4 text-sm text-slate-400 animate-pulse-slow">
                Cargando boleta...
              </p>
            </Card>
          ) : httpError ? (
            <TicketHttpError status={httpError.status} message={httpError.message} />
          ) : ticket ? (
            <Card className="p-6 md:p-8" glow>
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <GameTypeBadge type={ticket.gameType} />
                <StatusBadge status={ticket.status} />
              </div>

              <h2 className="text-2xl font-bold text-slate-100 mb-6">{ticket.title}</h2>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {ticket.gameNumber && (
                  <div className="flex gap-3">
                    <Hash className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                        Número jugado
                      </dt>
                      <dd className="mt-1 font-mono text-sm text-slate-100 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-850 inline-block">
                        {ticket.gameNumber}
                      </dd>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Calendar className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                      Fecha del sorteo
                    </dt>
                    <dd className="mt-1 text-sm text-slate-200">
                      {format(parseISO(ticket.gameDate), "PPPPp", { locale: es })}
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <DollarSign className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                      Valor apostado
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-purple-300">
                      {ticket.amount != null
                        ? `$${Number(ticket.amount).toLocaleString()}`
                        : "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                      Lugar de compra
                    </dt>
                    <dd className="mt-1 text-sm text-slate-200">
                      {ticket.place || "—"}
                    </dd>
                  </div>
                </div>

                {ticket.notes && (
                  <div className="sm:col-span-2 flex gap-3">
                    <FileText className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">
                        Notas
                      </dt>
                      <dd className="mt-1 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {ticket.notes}
                      </dd>
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-850 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      Creado:{" "}
                      {format(parseISO(ticket.createdAt), "PPp", { locale: es })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      Actualizado:{" "}
                      {format(parseISO(ticket.updatedAt), "PPp", { locale: es })}
                    </span>
                  </div>
                </div>
              </dl>
            </Card>
          ) : null}

          <ConfirmationModal
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={confirmDelete}
            title="¿Eliminar boleta?"
            message="Esta acción no se puede deshacer. El registro será eliminado permanentemente."
            loading={deleteLoading}
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
