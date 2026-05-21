"use client";

import React, { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  parseISO,
  isToday,
  isTomorrow,
  isThisWeek,
  addDays,
} from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertTriangle, Clock, MapPin, Ticket as TicketIcon } from "lucide-react";
import { Ticket } from "@/types";
import { Card } from "./ui/Card";
import { StatusBadge, GameTypeBadge } from "./ui/Badge";
import Link from "next/link";

interface CalendarProps {
  tickets: Ticket[];
}

export const Calendar: React.FC<CalendarProps> = ({ tickets }) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  // Navigation handlers
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Calendar dates calculation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start week on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = useMemo(() => {
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [startDate, endDate]);

  // Group tickets by date
  const ticketsByDate = useMemo(() => {
    const map: Record<string, Ticket[]> = {};
    tickets.forEach((ticket) => {
      try {
        const dateStr = format(parseISO(ticket.gameDate), "yyyy-MM-dd");
        if (!map[dateStr]) {
          map[dateStr] = [];
        }
        map[dateStr].push(ticket);
      } catch (e) {
        console.error("Error parsing ticket date:", ticket.gameDate);
      }
    });
    return map;
  }, [tickets]);

  // Selected date's tickets
  const selectedDateTickets = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return ticketsByDate[dateStr] || [];
  }, [selectedDate, ticketsByDate]);

  // Calculations for alerts
  const alerts = useMemo(() => {
    let todayCount = 0;
    let tomorrowCount = 0;
    let weekCount = 0;
    const today = new Date();
    const tomorrow = addDays(today, 1);

    tickets.forEach((ticket) => {
      if (ticket.status !== "Pendiente") return;

      try {
        const drawDate = parseISO(ticket.gameDate);
        if (isToday(drawDate)) {
          todayCount++;
        } else if (isTomorrow(drawDate)) {
          tomorrowCount++;
        }
        
        // Check if drawing is within the next 7 days
        const diffTime = drawDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 7) {
          weekCount++;
        }
      } catch (e) {}
    });

    return { todayCount, tomorrowCount, weekCount };
  }, [tickets]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar Grid */}
      <Card className="lg:col-span-2 flex flex-col" glow>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">
              Calendario de Sorteos
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-350 hover:text-white transition-all border border-slate-700/50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-slate-200 min-w-[120px] text-center capitalize">
              {format(currentMonth, "MMMM yyyy", { locale: es })}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-350 hover:text-white transition-all border border-slate-700/50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-450 uppercase mb-2">
          <div>Lun</div>
          <div>Mar</div>
          <div>Mié</div>
          <div>Jue</div>
          <div>Vie</div>
          <div>Sáb</div>
          <div>Dom</div>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-2 flex-grow">
          {days.map((day, idx) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const dayTickets = ticketsByDate[dateStr] || [];
            const hasDraws = dayTickets.length > 0;
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
            const isTodayDate = isToday(day);

            // Determine border and background styles
            let dayStyles = "relative aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 border ";
            
            if (isSelected) {
              dayStyles += "bg-gradient-to-br from-indigo-650/80 to-purple-650/80 border-purple-500 text-white shadow-lg shadow-purple-600/10";
            } else if (isTodayDate) {
              dayStyles += "bg-purple-950/20 border-purple-600/60 text-purple-300 font-bold";
            } else if (hasDraws) {
              dayStyles += "bg-indigo-950/15 border-indigo-500/35 hover:border-indigo-400/60 text-slate-100";
            } else if (!isCurrentMonth) {
              dayStyles += "bg-transparent border-transparent text-slate-600 hover:text-slate-500";
            } else {
              dayStyles += "bg-slate-900/30 border-slate-850 hover:border-slate-700 text-slate-350 hover:text-slate-200";
            }

            return (
              <div
                key={idx}
                className={dayStyles}
                onClick={() => setSelectedDate(day)}
              >
                <span>{day.getDate()}</span>
                {hasDraws && (
                  <div className="absolute bottom-1.5 flex gap-1 justify-center w-full">
                    {dayTickets.slice(0, 3).map((t, tIdx) => (
                      <span
                        key={tIdx}
                        className={`w-1.5 h-1.5 rounded-full ${
                          t.status === "Ganado"
                            ? "bg-emerald-400"
                            : t.status === "Perdido"
                            ? "bg-rose-450"
                            : "bg-amber-400"
                        }`}
                      />
                    ))}
                    {dayTickets.length > 3 && (
                      <span className="text-[8px] leading-none text-slate-400">+</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Alerts and Day Details */}
      <div className="flex flex-col gap-6">
        {/* Dynamic Alerts */}
        <Card className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-slate-250 uppercase tracking-wider mb-1">
            Alertas de sorteo
          </h3>
          
          {alerts.todayCount === 0 && alerts.tomorrowCount === 0 && alerts.weekCount === 0 ? (
            <div className="flex items-center gap-3 p-4 bg-slate-900/30 border border-slate-800/80 rounded-xl text-slate-400 text-xs">
              <Clock className="w-5 h-5 text-slate-500 shrink-0" />
              <p>No tienes sorteos pendientes en los próximos 7 días.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {alerts.todayCount > 0 && (
                <div className="flex items-center gap-3 p-3.5 bg-rose-950/30 border border-rose-555/20 text-rose-300 rounded-xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-450 shrink-0 animate-bounce" />
                  <div>
                    <p className="font-semibold">¡Sorteo hoy!</p>
                    <p className="text-rose-400/80">Tienes {alerts.todayCount} sorteo{alerts.todayCount > 1 ? "s" : ""} jugando hoy.</p>
                  </div>
                </div>
              )}
              {alerts.tomorrowCount > 0 && (
                <div className="flex items-center gap-3 p-3.5 bg-amber-950/30 border border-amber-555/20 text-amber-300 rounded-xl text-xs">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="font-semibold">Sorteo mañana</p>
                    <p className="text-amber-400/80">Tu sorteo es mañana ({alerts.tomorrowCount} boleta{alerts.tomorrowCount > 1 ? "s" : ""}).</p>
                  </div>
                </div>
              )}
              {alerts.weekCount > 0 && (
                <div className="flex items-center gap-3 p-3.5 bg-indigo-950/30 border border-indigo-555/20 text-indigo-300 rounded-xl text-xs">
                  <CalendarIcon className="w-5 h-5 text-indigo-400 shrink-0" />
                  <div>
                    <p className="font-semibold">Sorteos esta semana</p>
                    <p className="text-indigo-400/80">Tienes {alerts.weekCount} juego{alerts.weekCount > 1 ? "s" : ""} pendientes esta semana.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Selected Day Details */}
        <Card className="flex-grow flex flex-col gap-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-250 uppercase tracking-wider">
              Detalle del Día
            </h3>
            <p className="text-xs text-slate-450 mt-1 capitalize font-medium">
              {selectedDate ? format(selectedDate, "eeee dd 'de' MMMM", { locale: es }) : "Ninguna fecha seleccionada"}
            </p>
          </div>

          <div className="flex-grow overflow-y-auto max-h-[220px] flex flex-col gap-3 pr-1">
            {selectedDateTickets.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-6">
                <TicketIcon className="w-8 h-8 mb-2 text-slate-650" />
                <p className="text-xs">No hay sorteos registrados para este día.</p>
              </div>
            ) : (
              selectedDateTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-3 bg-slate-900/60 hover:bg-slate-850/80 border border-slate-800 rounded-xl transition-all flex flex-col gap-2 relative group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-xs font-bold text-slate-100 hover:text-purple-400 transition-colors line-clamp-1"
                    >
                      {ticket.title}
                    </Link>
                    <StatusBadge status={ticket.status} className="scale-90 origin-right" />
                  </div>
                  
                  <div className="flex justify-between items-center text-[11px] text-slate-400">
                    <GameTypeBadge type={ticket.gameType} className="scale-90 origin-left" />
                    {ticket.gameNumber && (
                      <span className="font-mono text-slate-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800/80">
                        N° {ticket.gameNumber}
                      </span>
                    )}
                  </div>

                  {ticket.amount && (
                    <div className="text-[11px] text-slate-450 flex justify-between items-center border-t border-slate-800/50 pt-1.5">
                      <span>Apostado:</span>
                      <span className="font-semibold text-purple-300">
                        ${Number(ticket.amount).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
