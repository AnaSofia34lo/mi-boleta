import React from "react";
import { TicketStatus, GameType } from "@/types";

interface BadgeProps {
  content: string;
  variant?: "success" | "warning" | "danger" | "info" | "neutral";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ content, variant = "neutral", className = "" }) => {
  const styles = {
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    danger: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    info: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
    neutral: "bg-slate-800 text-slate-350 border border-slate-700/55",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${styles[variant]} ${className}`}>
      {content}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TicketStatus; className?: string }> = ({ status, className }) => {
  const getVariant = () => {
    switch (status) {
      case "Ganado":
        return "success";
      case "Pendiente":
        return "warning";
      case "Perdido":
        return "danger";
      default:
        return "neutral";
    }
  };

  return <Badge content={status} variant={getVariant()} className={className} />;
};

export const GameTypeBadge: React.FC<{ type: GameType; className?: string }> = ({ type, className }) => {
  const getVariant = () => {
    switch (type) {
      case "Lotería":
        return "info";
      case "Rifa":
        return "success";
      case "Sorteo":
        return "warning";
      case "Boleta":
        return "neutral";
      case "Juego ocasional":
        return "neutral";
      default:
        return "neutral";
    }
  };

  return <Badge content={type} variant={getVariant()} className={className} />;
};
