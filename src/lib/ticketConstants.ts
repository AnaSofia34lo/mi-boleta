import { GameType, TicketStatus } from "@/types";

export const GAME_TYPE_OPTIONS: { value: GameType; label: string }[] = [
  { value: "Lotería", label: "Lotería" },
  { value: "Rifa", label: "Rifa" },
  { value: "Sorteo", label: "Sorteo" },
  { value: "Boleta", label: "Boleta" },
  { value: "Juego ocasional", label: "Juego ocasional" },
];

export const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: "Pendiente", label: "Pendiente" },
  { value: "Ganado", label: "Ganado" },
  { value: "Perdido", label: "Perdido" },
];

/** Opciones para filtros de listado (incluye valor vacío = todos) */
export const GAME_TYPE_FILTER_OPTIONS = [
  { value: "", label: "Todos los tipos" },
  ...GAME_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
];

export const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Todos los estados" },
  ...STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
];

export const DEFAULT_TICKET_FORM = {
  title: "",
  gameType: "Lotería" as GameType,
  gameNumber: "",
  gameDate: "",
  amount: "",
  place: "",
  status: "Pendiente" as TicketStatus,
  notes: "",
};
