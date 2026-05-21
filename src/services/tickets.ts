import { api } from "@/services/api";
import { GameType, Ticket, TicketStatus } from "@/types";

export interface TicketPayload {
  title: string;
  gameType: GameType;
  gameDate: string;
  status: TicketStatus;
  gameNumber?: string;
  amount?: number;
  place?: string;
  notes?: string;
}

export const ticketService = {
  getById: (id: string) => api.get<Ticket>(`/tickets/${id}`),

  create: (payload: TicketPayload) => api.post<Ticket>("/tickets", payload),

  update: (id: string, payload: Partial<TicketPayload>) =>
    api.put<Ticket>(`/tickets/${id}`, payload),

  delete: (id: string) => api.delete<void>(`/tickets/${id}`),
};
