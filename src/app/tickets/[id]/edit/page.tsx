"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { TicketForm } from "@/components/tickets/TicketForm";
import { TicketHttpError } from "@/components/tickets/TicketHttpError";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { ticketService } from "@/services/tickets";
import { ticketToFormValues } from "@/lib/ticketFormUtils";
import { TicketFormValues } from "@/lib/ticketValidation";
import { ApiError } from "@/services/api";
import { ArrowLeft, Edit2 } from "lucide-react";

export default function EditTicketPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const { showToast } = useToast();

  const [initialValues, setInitialValues] = useState<TicketFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [httpError, setHttpError] = useState<{ status: number; message: string } | null>(null);

  const fetchTicket = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setHttpError(null);
    try {
      const response = await ticketService.getById(id);
      setInitialValues(ticketToFormValues(response.data));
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

  const handleSubmit = async (payload: Parameters<typeof ticketService.update>[1]) => {
    if (!id) return;
    setSubmitting(true);
    try {
      await ticketService.update(id, payload);
      showToast("Juego actualizado correctamente", "success");
      router.push(`/tickets/${id}`);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status !== 400) {
        showToast(err.message, "error");
      }
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-3xl mx-auto flex flex-col gap-6 animate-fade-in pb-12">
          <div className="flex items-center gap-3">
            <Link
              href={id ? `/tickets/${id}` : "/tickets"}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
                <Edit2 className="w-7 h-7 text-purple-400" />
                Editar Juego
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Modifica los datos de tu boleta o sorteo
              </p>
            </div>
          </div>

          {loading ? (
            <Card className="p-12 flex flex-col items-center justify-center min-h-[320px]" glow>
              <Spinner size="lg" />
              <p className="mt-4 text-sm text-slate-400 animate-pulse-slow">
                Cargando datos...
              </p>
            </Card>
          ) : httpError ? (
            <TicketHttpError status={httpError.status} message={httpError.message} />
          ) : initialValues ? (
            <Card className="p-6 md:p-8" glow>
              <TicketForm
                key={id}
                initialValues={initialValues}
                onSubmit={handleSubmit}
                submitLabel="Guardar cambios"
                loading={submitting}
                cancelHref={id ? `/tickets/${id}` : "/tickets"}
              />
            </Card>
          ) : null}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
