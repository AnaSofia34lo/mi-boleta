"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AlertTriangle, ArrowLeft, ShieldOff, SearchX } from "lucide-react";
import { getHttpErrorMessage } from "@/lib/apiErrors";

interface TicketHttpErrorProps {
  status: number;
  message?: string;
}

export const TicketHttpError: React.FC<TicketHttpErrorProps> = ({ status, message }) => {
  const displayMessage = message || getHttpErrorMessage(status);

  const Icon =
    status === 404 ? SearchX : status === 403 ? ShieldOff : AlertTriangle;

  const title =
    status === 404
      ? "Boleta no encontrada"
      : status === 403
        ? "Acceso denegado"
        : status === 400
          ? "Datos inválidos"
          : "Error al cargar";

  return (
    <Card className="p-8 md:p-12 text-center max-w-lg mx-auto" glow>
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
          <Icon className="w-7 h-7 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-100">{title}</h2>
        <p className="text-sm text-slate-400">{displayMessage}</p>
        <Link href="/tickets" className="mt-2">
          <Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Volver a mis boletas
          </Button>
        </Link>
      </div>
    </Card>
  );
};
