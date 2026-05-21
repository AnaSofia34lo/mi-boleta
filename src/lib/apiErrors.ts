import { ApiError } from "@/services/api";

const FIELD_LABELS: Record<string, string> = {
  title: "Nombre del sorteo",
  gameType: "Tipo de juego",
  gameNumber: "Número jugado",
  gameDate: "Fecha del sorteo",
  amount: "Valor apostado",
  place: "Lugar de compra",
  status: "Estado",
  notes: "Notas",
  name: "Nombre",
  email: "Correo electrónico",
  password: "Contraseña",
};

/**
 * Parsea errores 400 de la API: "Datos inválidos: title: ...; gameDate: ..."
 */
export function parseApiFieldErrors(message: string): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  const normalized = message.replace(/^Datos inválidos:\s*/i, "").trim();
  if (!normalized) return fieldErrors;

  const parts = normalized.split(";").map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const colonIdx = part.indexOf(":");
    if (colonIdx === -1) continue;
    const field = part.slice(0, colonIdx).trim();
    const msg = part.slice(colonIdx + 1).trim();
    if (field && msg) {
      fieldErrors[field] = msg;
    }
  }
  return fieldErrors;
}

export function getHttpErrorMessage(status: number, fallback?: string): string {
  switch (status) {
    case 400:
      return fallback || "Los datos enviados no son válidos. Revisa el formulario.";
    case 401:
      return fallback || "Sesión no válida. Inicia sesión de nuevo.";
    case 403:
      return fallback || "No tienes permiso para realizar esta acción.";
    case 404:
      return fallback || "El recurso solicitado no fue encontrado.";
    case 409:
      return fallback || "Conflicto con los datos enviados.";
    default:
      return fallback || "Ocurrió un error inesperado. Intenta de nuevo.";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getFieldLabel(field: string): string {
  return FIELD_LABELS[field] || field;
}
