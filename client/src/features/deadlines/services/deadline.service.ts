import {
  CreateDeadlineInput,
  EnrichedDeadline,
  ProceduralDeadline,
} from '../types/deadline.types.ts';
import { buildInitialDeadlines } from '../data/deadlines.mock.ts';
import { enrichDeadline, toISODateString } from '../utils/deadline.utils.ts';

const STORAGE_KEY = 'alfred_sic_deadlines_v2';

function loadRawDeadlines(): ProceduralDeadline[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProceduralDeadline[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  const initial = buildInitialDeadlines();
  saveRawDeadlines(initial);
  return initial;
}

function saveRawDeadlines(items: ProceduralDeadline[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export const deadlineService = {
  getAll(): EnrichedDeadline[] {
    return loadRawDeadlines()
      .map(enrichDeadline)
      .sort((a, b) => {
        if (a.isValidated !== b.isValidated) return a.isValidated ? 1 : -1;
        return a.daysRemaining - b.daysRemaining;
      });
  },

  getUrgentCount(): number {
    return this.getAll().filter(
      (item) => !item.isValidated && (item.urgency === 'VENCIDO' || item.urgency === 'CRITICO')
    ).length;
  },

  create(input: CreateDeadlineInput): EnrichedDeadline {
    const current = loadRawDeadlines();
    const newItem: ProceduralDeadline = {
      id: `dl-${Date.now()}`,
      ...input,
      isValidated: false,
    };
    const updated = [newItem, ...current];
    saveRawDeadlines(updated);
    return enrichDeadline(newItem);
  },

  toggleValidation(
    id: string,
    validatorName: string,
    comment?: string
  ): EnrichedDeadline | null {
    const current = loadRawDeadlines();
    let updatedItem: ProceduralDeadline | null = null;

    const next = current.map((item) => {
      if (item.id !== id) return item;
      const nextValidated = !item.isValidated;
      updatedItem = {
        ...item,
        isValidated: nextValidated,
        validatedBy: nextValidated ? validatorName : undefined,
        validatedAt: nextValidated ? toISODateString(new Date()) : undefined,
        validationComment: nextValidated
          ? comment?.trim() || 'Revisión procesal confirmada por funcionario responsable.'
          : undefined,
      };
      return updatedItem;
    });

    saveRawDeadlines(next);
    return updatedItem ? enrichDeadline(updatedItem) : null;
  },

  resetDemoData(): EnrichedDeadline[] {
    const initial = buildInitialDeadlines();
    saveRawDeadlines(initial);
    return initial.map(enrichDeadline);
  },
};

export default deadlineService;
