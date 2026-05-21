"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { TicketForm } from "@/components/tickets/TicketForm";
import { useToast } from "@/context/ToastContext";
import { ticketService } from "@/services/tickets";
import { getEmptyFormValues } from "@/lib/ticketFormUtils";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { ApiError } from "@/services/api";

export default function CreateTicketPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload: Parameters<typeof ticketService.create>[0]) => {
    setSubmitting(true);
    try {
      const response = await ticketService.create(payload);
      showToast("Juego registrado correctamente", "success");
      router.push(`/tickets/${response.data.id}`);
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
              href="/tickets"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
                <PlusCircle className="w-7 h-7 text-purple-400" />
                Registrar Juego
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Completa los datos de tu boleta, rifa o sorteo
              </p>
            </div>
          </div>

          <Card className="p-6 md:p-8" glow>
            <TicketForm
              initialValues={getEmptyFormValues()}
              onSubmit={handleSubmit}
              submitLabel="Registrar juego"
              loading={submitting}
              cancelHref="/tickets"
            />
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
