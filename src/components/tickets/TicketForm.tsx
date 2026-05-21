"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  Ticket as TicketIcon,
  Hash,
  Calendar,
  DollarSign,
  MapPin,
  FileText,
  Tag,
} from "lucide-react";
import { GAME_TYPE_OPTIONS, STATUS_OPTIONS } from "@/lib/ticketConstants";
import {
  TicketFormValues,
  TicketFormErrors,
  validateTicketForm,
  hasFormErrors,
} from "@/lib/ticketValidation";
import { formValuesToPayload } from "@/lib/ticketFormUtils";
import { TicketPayload } from "@/services/tickets";
import { parseApiFieldErrors } from "@/lib/apiErrors";
import { ApiError } from "@/services/api";

interface TicketFormProps {
  initialValues: TicketFormValues;
  onSubmit: (payload: TicketPayload) => Promise<void>;
  submitLabel: string;
  loading?: boolean;
  cancelHref?: string;
}

export const TicketForm: React.FC<TicketFormProps> = ({
  initialValues,
  onSubmit,
  submitLabel,
  loading = false,
  cancelHref = "/tickets",
}) => {
  const [values, setValues] = useState<TicketFormValues>(initialValues);
  const [errors, setErrors] = useState<TicketFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const updateField = <K extends keyof TicketFormValues>(
    field: K,
    value: TicketFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateTicketForm(values);
    if (hasFormErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    try {
      await onSubmit(formValuesToPayload(values));
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          const fieldErrors = parseApiFieldErrors(err.message);
          if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors as TicketFormErrors);
          }
        }
        setSubmitError(err.message);
      } else if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Error al guardar el juego. Intenta de nuevo.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="p-3.5 bg-rose-950/40 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <Input
            label="Nombre del sorteo *"
            value={values.title}
            onChange={(e) => updateField("title", e.target.value)}
            error={errors.title}
            placeholder="Ej: Lotería de Medellín"
            leftIcon={<TicketIcon className="w-4 h-4" />}
            disabled={loading}
            maxLength={120}
          />
        </div>

        <Select
          label="Tipo de juego *"
          options={GAME_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          value={values.gameType}
          onChange={(e) => updateField("gameType", e.target.value as TicketFormValues["gameType"])}
          error={errors.gameType}
          disabled={loading}
        />

        <Select
          label="Estado *"
          options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          value={values.status}
          onChange={(e) => updateField("status", e.target.value as TicketFormValues["status"])}
          error={errors.status}
          disabled={loading}
        />

        <Input
          label="Número jugado"
          value={values.gameNumber}
          onChange={(e) => updateField("gameNumber", e.target.value)}
          error={errors.gameNumber}
          placeholder="Ej: 1234"
          leftIcon={<Hash className="w-4 h-4" />}
          disabled={loading}
          maxLength={50}
          helperText="Opcional"
        />

        <Input
          label="Fecha y hora del sorteo *"
          type="datetime-local"
          value={values.gameDate}
          onChange={(e) => updateField("gameDate", e.target.value)}
          error={errors.gameDate}
          leftIcon={<Calendar className="w-4 h-4" />}
          disabled={loading}
        />

        <Input
          label="Valor apostado"
          type="number"
          min={0}
          step="0.01"
          value={values.amount}
          onChange={(e) => updateField("amount", e.target.value)}
          error={errors.amount}
          placeholder="Ej: 5000"
          leftIcon={<DollarSign className="w-4 h-4" />}
          disabled={loading}
          helperText="Opcional — en pesos"
        />

        <Input
          label="Lugar de compra"
          value={values.place}
          onChange={(e) => updateField("place", e.target.value)}
          error={errors.place}
          placeholder="Ej: Tienda La Esquina"
          leftIcon={<MapPin className="w-4 h-4" />}
          disabled={loading}
          maxLength={120}
          helperText="Opcional"
        />

        <div className="md:col-span-2">
          <TextArea
            label="Notas adicionales"
            value={values.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            error={errors.notes}
            placeholder="Premio a ganar, detalles del sorteo, etc."
            disabled={loading}
            rows={4}
            maxLength={1000}
          />
          <p className="text-[10px] text-slate-500 mt-1 text-right">
            {values.notes.length}/1000
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-4 border-t border-slate-850">
        <Link href={cancelHref}>
          <Button type="button" variant="secondary" disabled={loading}>
            Cancelar
          </Button>
        </Link>
        <Button type="submit" loading={loading} leftIcon={<Tag className="w-4 h-4" />}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
