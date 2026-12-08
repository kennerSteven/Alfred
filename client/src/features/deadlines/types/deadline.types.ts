export type DeadlineUrgency = 'VENCIDO' | 'CRITICO' | 'PROXIMO' | 'AL_DIA' | 'VALIDADO';

export type ProceduralStage =
  | 'ACTOS_URGENTES'
  | 'INDAGACION'
  | 'IMPUTACION'
  | 'ACUSACION'
  | 'PREPARATORIA'
  | 'JUICIO_ORAL'
  | 'PERITAJE_FORENSE';

export interface ProceduralDeadline {
  id: string;
  caseNumber: string;
  crimeType: string;
  title: string;
  stage: ProceduralStage;
  legalBasis: string;
  startDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  responsibleUnit: string;
  assignedOfficer: string;
  notes?: string;
  isValidated: boolean;
  validatedBy?: string;
  validatedAt?: string;
  validationComment?: string;
}

export interface EnrichedDeadline extends ProceduralDeadline {
  daysRemaining: number;
  urgency: DeadlineUrgency;
  progressPercent: number;
}

export interface DeadlineFilters {
  caseNumber: string;
  urgency: DeadlineUrgency | 'TODOS';
  stage: ProceduralStage | 'TODOS';
  search: string;
}

export interface CreateDeadlineInput {
  caseNumber: string;
  crimeType: string;
  title: string;
  stage: ProceduralStage;
  legalBasis: string;
  startDate: string;
  dueDate: string;
  responsibleUnit: string;
  assignedOfficer: string;
  notes?: string;
}

export interface DeadlineSummaryMetrics {
  total: number;
  overdue: number;
  critical: number;
  upcoming: number;
  onTrack: number;
  validated: number;
}
