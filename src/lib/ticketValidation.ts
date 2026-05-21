import { GameType, TicketStatus } from "@/types";
import { datetimeLocalToIso } from "./ticketDates";

export interface TicketFormValues {
  title: string;
  gameType: GameType | "";
  gameNumber: string;
  gameDate: string;
  amount: string;
  place: string;
  status: TicketStatus | "";
  notes: string;
}

export type TicketFormErrors = Partial<Record<keyof TicketFormValues, string>>;

export function validateTicketForm(values: TicketFormValues): TicketFormErrors {
  const errors: TicketFormErrors = {};

  if (!values.title.trim()) {
    errors.title = "El nombre del sorteo es obligatorio";
  } else if (values.title.trim().length > 120) {
    errors.title = "El título no puede exceder 120 caracteres";
  }

  if (!values.gameType) {
    errors.gameType = "Selecciona un tipo de juego";
  }

  if (!values.gameDate.trim()) {
    errors.gameDate = "La fecha del sorteo es obligatoria";
  } else if (!datetimeLocalToIso(values.gameDate)) {
    errors.gameDate = "Ingresa una fecha y hora válidas";
  }

  if (!values.status) {
    errors.status = "Selecciona un estado";
  }

  if (values.gameNumber.trim()) {
    if (values.gameNumber.trim().length > 50) {
      errors.gameNumber = "El número no puede exceder 50 caracteres";
    }
  }

  if (values.amount.trim()) {
    const num = Number(values.amount);
    if (Number.isNaN(num)) {
      errors.amount = "El valor apostado debe ser un número válido";
    } else if (num < 0) {
      errors.amount = "El valor no puede ser negativo";
    }
  }

  if (values.place.trim() && values.place.trim().length > 120) {
    errors.place = "El lugar no puede exceder 120 caracteres";
  }

  if (values.notes.length > 1000) {
    errors.notes = "Las notas no pueden exceder 1000 caracteres";
  }

  return errors;
}

export function hasFormErrors(errors: TicketFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
