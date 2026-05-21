import { TicketPayload } from "@/services/tickets";
import { Ticket } from "@/types";
import { datetimeLocalToIso, isoToDatetimeLocal } from "./ticketDates";
import { DEFAULT_TICKET_FORM } from "./ticketConstants";
import { TicketFormValues } from "./ticketValidation";

export function ticketToFormValues(ticket: Ticket): TicketFormValues {
  return {
    title: ticket.title,
    gameType: ticket.gameType,
    gameNumber: ticket.gameNumber ?? "",
    gameDate: isoToDatetimeLocal(ticket.gameDate),
    amount: ticket.amount != null ? String(ticket.amount) : "",
    place: ticket.place ?? "",
    status: ticket.status,
    notes: ticket.notes ?? "",
  };
}

export function formValuesToPayload(values: TicketFormValues): TicketPayload {
  const payload: TicketPayload = {
    title: values.title.trim(),
    gameType: values.gameType as TicketPayload["gameType"],
    gameDate: datetimeLocalToIso(values.gameDate),
    status: values.status as TicketPayload["status"],
  };

  if (values.gameNumber.trim()) {
    payload.gameNumber = values.gameNumber.trim();
  }
  if (values.amount.trim()) {
    payload.amount = Number(values.amount);
  }
  if (values.place.trim()) {
    payload.place = values.place.trim();
  }
  if (values.notes.trim()) {
    payload.notes = values.notes.trim();
  }

  return payload;
}

export function getEmptyFormValues(): TicketFormValues {
  return { ...DEFAULT_TICKET_FORM };
}
