import React, { useMemo, useState } from 'react';
import { EnrichedDeadline } from '../types/deadline.types.ts';
import { toISODateString, URGENCY_CONFIG } from '../utils/deadline.utils.ts';

interface DeadlineCalendarProps {
  deadlines: EnrichedDeadline[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const DeadlineCalendar: React.FC<DeadlineCalendarProps> = ({
  deadlines,
  selectedDate,
  onSelectDate,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayStr = useMemo(() => toISODateString(new Date()), []);

  const deadlinesByDate = useMemo(() => {
    const map = new Map<string, EnrichedDeadline[]>();
    for (const item of deadlines) {
      const existing = map.get(item.dueDate) || [];
      existing.push(item);
      map.set(item.dueDate, existing);
    }
    return map;
  }, [deadlines]);

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDays = lastDayOfMonth.getDate();

    const cells: Array<{ dateStr: string | null; dayNumber: number | null }> = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push({ dateStr: null, dayNumber: null });
    }
    for (let day = 1; day <= totalDays; day += 1) {
      const d = new Date(year, month, day);
      cells.push({ dateStr: toISODateString(d), dayNumber: day });
    }
    return cells;
  }, [viewDate]);

  const monthTitle = viewDate.toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(null);
  };

  return (
    <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black text-[#120B8F] capitalize">{monthTitle}</h2>
          <p className="text-[11px] text-[#120B8F]/60">
            Calendario de vencimientos procesales
          </p>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mes anterior"
            className="w-8 h-8 rounded-xl border border-[#BDC7D7]/70 bg-[#F8FAFC] hover:bg-white text-[#120B8F] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
          >
            &lsaquo;
          </button>
          <button
            type="button"
            onClick={handleToday}
            className="px-2.5 h-8 rounded-xl border border-[#BDC7D7]/70 bg-[#F8FAFC] hover:bg-white text-[#120B8F] font-bold text-[11px] transition-colors cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Mes siguiente"
            className="w-8 h-8 rounded-xl border border-[#BDC7D7]/70 bg-[#F8FAFC] hover:bg-white text-[#120B8F] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
          >
            &rsaquo;
          </button>
        </div>
      </div>

      {/* ENCABEZADOS DE DÍAS */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* CELDAS DEL MES */}
      <div className="grid grid-cols-7 gap-1.5">
        {calendarDays.map((cell, idx) => {
          if (!cell.dateStr || cell.dayNumber === null) {
            return <div key={`empty-${idx}`} className="h-11 rounded-xl bg-transparent" />;
          }

          const dayItems = deadlinesByDate.get(cell.dateStr) || [];
          const isToday = cell.dateStr === todayStr;
          const isSelected = cell.dateStr === selectedDate;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : cell.dateStr)}
              className={`h-11 rounded-xl border flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#120B8F] text-white border-[#120B8F] shadow-sm'
                  : isToday
                  ? 'bg-[#5087F7]/12 text-[#120B8F] border-[#5087F7]/60 font-black'
                  : dayItems.length > 0
                  ? 'bg-[#F8FAFC] text-[#120B8F] border-[#BDC7D7]/80 hover:border-[#5087F7]'
                  : 'bg-white text-[#120B8F]/75 border-transparent hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="text-xs font-bold leading-none">{cell.dayNumber}</span>
              {dayItems.length > 0 && (
                <div className="flex items-center space-x-1 mt-1.5">
                  {dayItems.slice(0, 3).map((item) => (
                    <span
                      key={item.id}
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white' : URGENCY_CONFIG[item.urgency].dotColor
                      }`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* LEYENDA */}
      <div className="pt-3 border-t border-[#BDC7D7]/50 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#120B8F]/70">
        <span className="inline-flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-600" />
          <span>Crítico / Vencido</span>
        </span>
        <span className="inline-flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span>Próximo</span>
        </span>
        <span className="inline-flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Al día</span>
        </span>
        <span className="inline-flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-[#5087F7]" />
          <span>Validado</span>
        </span>
      </div>

      {selectedDate && (
        <div className="flex items-center justify-between bg-[#5087F7]/10 border border-[#5087F7]/25 rounded-xl px-3 py-2 text-[11px] font-bold text-[#120B8F]">
          <span>Filtrado por fecha: {selectedDate}</span>
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className="text-[#5087F7] hover:underline cursor-pointer"
          >
            Limpiar
          </button>
        </div>
      )}
    </div>
  );
};

export default DeadlineCalendar;
