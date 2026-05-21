import { User, UserRole } from "@/types";

/** Lee el payload del JWT (solo cliente; no valida firma). */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getRoleFromToken(token: string): UserRole | undefined {
  const payload = decodeJwtPayload(token);
  if (payload?.role === "admin" || payload?.role === "user") {
    return payload.role as UserRole;
  }
  return undefined;
}

/** Alinea el usuario guardado con el rol que trae el token actual. */
export function mergeUserWithTokenRole(user: User, token: string): User {
  const roleFromToken = getRoleFromToken(token);
  return {
    ...user,
    role: roleFromToken ?? user.role ?? "user",
  };
}
