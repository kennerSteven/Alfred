import {
  DeadlineSummaryMetrics,
  DeadlineUrgency,
  EnrichedDeadline,
  ProceduralDeadline,
  ProceduralStage,
} from '../types/deadline.types.ts';

export const STAGE_LABELS: Record<ProceduralStage, string> = {
  ACTOS_URGENTES: 'Actos Urgentes',
  INDAGACION: 'Indagación Preliminar',
  IMPUTACION: 'Formulación de Imputación',
  ACUSACION: 'Escrito de Acusación',
  PREPARATORIA: 'Audiencia Preparatoria',
  JUICIO_ORAL: 'Juicio Oral',
  PERITAJE_FORENSE: 'Peritaje Forense',
};

export const URGENCY_CONFIG: Record<
  DeadlineUrgency,
  {
    label: string;
    badgeVariant: 'red' | 'orange' | 'green' | 'lightBlue' | 'blue';
    dotColor: string;
    cardBorder: string;
    cardBg: string;
  }
> = {
  VENCIDO: {
    label: 'Vencido',
    badgeVariant: 'red',
    dotColor: 'bg-rose-600',
    cardBorder: 'border-rose-300',
    cardBg: 'bg-rose-50/40',
  },
  CRITICO: {
    label: 'Crítico',
    badgeVariant: 'red',
    dotColor: 'bg-rose-500',
    cardBorder: 'border-rose-200',
    cardBg: 'bg-rose-50/25',
  },
  PROXIMO: {
    label: 'Próximo a vencer',
    badgeVariant: 'orange',
    dotColor: 'bg-amber-500',
    cardBorder: 'border-amber-200',
    cardBg: 'bg-amber-50/25',
  },
  AL_DIA: {
    label: 'Al día',
    badgeVariant: 'green',
    dotColor: 'bg-emerald-500',
    cardBorder: 'border-[#BDC7D7]/70',
    cardBg: 'bg-white',
  },
  VALIDADO: {
    label: 'Validado',
    badgeVariant: 'lightBlue',
    dotColor: 'bg-[#5087F7]',
    cardBorder: 'border-[#8BCFF1]/70',
    cardBg: 'bg-[#F8FAFC]/80',
  },
};

export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysFromToday(offsetDays: number): string {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + offsetDays);
  return toISODateString(base);
}

export function calculateDaysRemaining(dueDateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dueDateStr.split('-').map(Number);
  const due = new Date(year, (month || 1) - 1, day || 1);
  due.setHours(0, 0, 0, 0);

  const diffMs = due.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function computeUrgency(daysRemaining: number, isValidated: boolean): DeadlineUrgency {
  if (isValidated) return 'VALIDADO';
  if (daysRemaining < 0) return 'VENCIDO';
  if (daysRemaining <= 3) return 'CRITICO';
  if (daysRemaining <= 10) return 'PROXIMO';
  return 'AL_DIA';
}

export function computeProgressPercent(startDateStr: string, dueDateStr: string): number {
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [dy, dm, dd] = dueDateStr.split('-').map(Number);
  const start = new Date(sy, (sm || 1) - 1, sd || 1).getTime();
  const due = new Date(dy, (dm || 1) - 1, dd || 1).getTime();
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const total = Math.max(due - start, 1);
  const elapsed = now.getTime() - start;
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

export function enrichDeadline(deadline: ProceduralDeadline): EnrichedDeadline {
  const daysRemaining = calculateDaysRemaining(deadline.dueDate);
  const urgency = computeUrgency(daysRemaining, deadline.isValidated);
  const progressPercent = deadline.isValidated
    ? 100
    : computeProgressPercent(deadline.startDate, deadline.dueDate);

  return {
    ...deadline,
    daysRemaining,
    urgency,
    progressPercent,
  };
}

export function summarizeDeadlines(items: EnrichedDeadline[]): DeadlineSummaryMetrics {
  return items.reduce<DeadlineSummaryMetrics>(
    (acc, item) => {
      acc.total += 1;
      if (item.urgency === 'VENCIDO') acc.overdue += 1;
      else if (item.urgency === 'CRITICO') acc.critical += 1;
      else if (item.urgency === 'PROXIMO') acc.upcoming += 1;
      else if (item.urgency === 'AL_DIA') acc.onTrack += 1;
      else if (item.urgency === 'VALIDADO') acc.validated += 1;
      return acc;
    },
    { total: 0, overdue: 0, critical: 0, upcoming: 0, onTrack: 0, validated: 0 }
  );
}

export function formatRemainingLabel(daysRemaining: number, isValidated: boolean): string {
  if (isValidated) return 'Cumplido y validado';
  if (daysRemaining < 0) {
    const abs = Math.abs(daysRemaining);
    return `Vencido hace ${abs} ${abs === 1 ? 'día' : 'días'}`;
  }
  if (daysRemaining === 0) return 'Vence hoy';
  if (daysRemaining === 1) return 'Vence mañana (1 día)';
  return `Faltan ${daysRemaining} días`;
}

export function formatHumanDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
