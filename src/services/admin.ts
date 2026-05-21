import { api } from "@/services/api";
import { Ticket } from "@/types";

export interface AdminTicketsQuery {
  q?: string;
  status?: string;
  gameType?: string;
  userId?: string;
  page?: number;
  pageSize?: number;
}

export const adminService = {
  getTickets: (params: AdminTicketsQuery) =>
    api.get<Ticket[]>("/admin/tickets", {
      q: params.q,
      status: params.status,
      gameType: params.gameType,
      userId: params.userId,
      page: params.page,
      pageSize: params.pageSize,
    }),
};
