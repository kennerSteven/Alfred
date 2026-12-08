import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth.ts';
import caseService from '../../cases/services/case.service.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';
import { Button } from '../../../shared/components/ui/Button.tsx';
import deadlineService from '../services/deadline.service.ts';
import {
  CreateDeadlineInput,
  DeadlineFilters,
  DeadlineUrgency,
  EnrichedDeadline,
  ProceduralStage,
} from '../types/deadline.types.ts';
import {
  formatHumanDate,
  formatRemainingLabel,
  STAGE_LABELS,
  summarizeDeadlines,
  URGENCY_CONFIG,
} from '../utils/deadline.utils.ts';
import { DeadlineCalendar } from '../components/DeadlineCalendar.tsx';
import { DeadlineNotificationsPanel } from '../components/DeadlineNotificationsPanel.tsx';
import { NewDeadlineModal } from '../components/NewDeadlineModal.tsx';

export const DeadlinesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCaseParam = searchParams.get('case') || 'TODOS';

  const [deadlines, setDeadlines] = useState<EnrichedDeadline[]>(() => deadlineService.getAll());
  const [availableCases, setAvailableCases] = useState<Array<{ caseNumber: string; crimeType: string }>>([
    { caseNumber: '2026-04823', crimeType: 'Hurto Calificado' },
    { caseNumber: '2026-04790', crimeType: 'Extorsión' },
    { caseNumber: '2026-04611', crimeType: 'Homicidio' },
    { caseNumber: '2026-01149', crimeType: 'Hurto Calificado' },
  ]);

  const [filters, setFilters] = useState<DeadlineFilters>({
    caseNumber: initialCaseParam,
    urgency: 'TODOS',
    stage: 'TODOS',
    search: '',
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    caseService
      .listCases()
      .then((cases) => {
        if (cases.length > 0) {
          setAvailableCases(cases.map((c) => ({ caseNumber: c.caseNumber, crimeType: c.crimeType })));
        }
      })
      .catch(() => {
        // Keep seeded fallback case options if backend is offline
      });
  }, []);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const metrics = useMemo(() => summarizeDeadlines(deadlines), [deadlines]);

  const uniqueCaseNumbers = useMemo(() => {
    const set = new Set<string>(availableCases.map((c) => c.caseNumber));
    deadlines.forEach((d) => set.add(d.caseNumber));
    return Array.from(set).sort();
  }, [availableCases, deadlines]);

  const filteredDeadlines = useMemo(() => {
    return deadlines.filter((item) => {
      if (filters.caseNumber !== 'TODOS' && item.caseNumber !== filters.caseNumber) return false;
      if (filters.urgency !== 'TODOS' && item.urgency !== filters.urgency) return false;
      if (filters.stage !== 'TODOS' && item.stage !== filters.stage) return false;
      if (selectedDate && item.dueDate !== selectedDate) return false;
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.caseNumber.toLowerCase().includes(q) ||
          item.legalBasis.toLowerCase().includes(q) ||
          item.assignedOfficer.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [deadlines, filters, selectedDate]);

  const handleCreateDeadline = (input: CreateDeadlineInput) => {
    deadlineService.create(input);
    setDeadlines(deadlineService.getAll());
    showFeedback(`Plazo procesal registrado para el Caso ${input.caseNumber}.`);
  };

  const handleConfirmValidation = (id: string, customComment?: string) => {
    const validator = user?.fullName || 'Funcionario Institucional';
    deadlineService.toggleValidation(id, validator, customComment);
    setDeadlines(deadlineService.getAll());
    setReviewingId(null);
    setReviewComment('');
    showFeedback('Estado de revisión y validación del término actualizado correctamente.');
  };

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#120B8F] tracking-tight">
            Control de Términos y Alertas Procesales
          </h1>
          <p className="text-xs text-[#120B8F]/70 mt-1">
            Seguimiento automatizado de plazos legales (Ley 906 de 2004) para prevenir vencimientos
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => setIsNewModalOpen(true)}
          className="shrink-0"
        >
          + Nuevo Término Procesal
        </Button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
          ✓ {feedback}
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-rose-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block">
            Críticos / Vencidos
          </span>
          <span className="text-3xl font-black text-rose-600 block mt-1">
            {metrics.overdue + metrics.critical}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            {metrics.overdue} vencidos • {metrics.critical} ≤ 3 días
          </span>
        </div>

        <div className="bg-white border border-amber-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">
            Próximos a Vencer
          </span>
          <span className="text-3xl font-black text-amber-600 block mt-1">
            {metrics.upcoming}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            Ventana preventiva (4 a 10 días)
          </span>
        </div>

        <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            En Término (Al Día)
          </span>
          <span className="text-3xl font-black text-emerald-700 block mt-1">
            {metrics.onTrack}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            Más de 10 días disponibles
          </span>
        </div>

        <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5087F7] block">
            Validados / Revisados
          </span>
          <span className="text-3xl font-black text-[#120B8F] block mt-1">
            {metrics.validated}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            De {metrics.total} términos totales
          </span>
        </div>
      </div>

      {/* BARRA DE FILTROS */}
      <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
          placeholder="Buscar actuación, artículo o funcionario..."
          className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3.5 py-2 text-xs text-[#120B8F] placeholder-[#120B8F]/40 focus:outline-none focus:border-[#5087F7]"
        />

        <select
          value={filters.caseNumber}
          onChange={(e) => setFilters((prev) => ({ ...prev, caseNumber: e.target.value }))}
          className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
        >
          <option value="TODOS">Todos los casos</option>
          {uniqueCaseNumbers.map((num) => (
            <option key={num} value={num}>
              Caso N° {num}
            </option>
          ))}
        </select>

        <select
          value={filters.urgency}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, urgency: e.target.value as DeadlineUrgency | 'TODOS' }))
          }
          className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
        >
          <option value="TODOS">Todos los niveles de urgencia</option>
          <option value="VENCIDO">Vencido</option>
          <option value="CRITICO">Crítico (≤ 3 días)</option>
          <option value="PROXIMO">Próximo a vencer (4-10 días)</option>
          <option value="AL_DIA">Al día (&gt; 10 días)</option>
          <option value="VALIDADO">Validados</option>
        </select>

        <select
          value={filters.stage}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, stage: e.target.value as ProceduralStage | 'TODOS' }))
          }
          className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
        >
          <option value="TODOS">Todas las etapas procesales</option>
          {(Object.keys(STAGE_LABELS) as ProceduralStage[]).map((stageKey) => (
            <option key={stageKey} value={stageKey}>
              {STAGE_LABELS[stageKey]}
            </option>
          ))}
        </select>
      </div>

      {/* CONTENIDO PRINCIPAL: LISTA DE PLAZOS + CALENDARIO Y PANEL DE NOTIFICACIONES */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA (7 COLS): LISTADO DETALLADO */}
        <div className="xl:col-span-7 space-y-4">
          {filteredDeadlines.length === 0 ? (
            <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-12 text-center space-y-2 shadow-sm">
              <p className="text-sm font-bold text-[#120B8F]">
                No se encontraron términos procesales con los filtros seleccionados
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilters({ caseNumber: 'TODOS', urgency: 'TODOS', stage: 'TODOS', search: '' });
                  setSelectedDate(null);
                }}
                className="text-xs font-bold text-[#5087F7] hover:underline cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            filteredDeadlines.map((item) => {
              const cfg = URGENCY_CONFIG[item.urgency];
              const isReviewing = reviewingId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-3xl border p-5 sm:p-6 shadow-sm transition-all space-y-4 ${cfg.cardBorder} ${cfg.cardBg}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/cases/${item.caseNumber}`}
                          className="text-xs font-black text-[#5087F7] hover:underline"
                        >
                          Caso N° {item.caseNumber}
                        </Link>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#120B8F]/8 text-[#120B8F]">
                          {STAGE_LABELS[item.stage]}
                        </span>
                        <span className="text-[11px] text-[#120B8F]/60 font-semibold">
                          {item.crimeType}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-[#120B8F] leading-snug">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex flex-col items-end space-y-1 shrink-0">
                      <Badge variant={cfg.badgeVariant}>{cfg.label}</Badge>
                      <span className="text-[11px] font-bold text-[#120B8F]/80">
                        {formatRemainingLabel(item.daysRemaining, item.isValidated)}
                      </span>
                    </div>
                  </div>

                  {/* BARRA DE PROGRESO DE TÉRMINO */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#120B8F]/65 font-medium">
                      <span>Inicio: {formatHumanDate(item.startDate)}</span>
                      <span className="font-bold text-[#120B8F]">
                        Vencimiento: {formatHumanDate(item.dueDate)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#BDC7D7]/40 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${cfg.dotColor}`}
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#120B8F]/75 bg-white/75 rounded-2xl p-3 border border-[#BDC7D7]/40">
                    <div>
                      <span className="font-bold text-[#120B8F] block">Fundamento legal:</span>
                      <span>{item.legalBasis}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[#120B8F] block">Responsable:</span>
                      <span>
                        {item.assignedOfficer} • {item.responsibleUnit}
                      </span>
                    </div>
                  </div>

                  {item.notes && (
                    <p className="text-xs text-[#120B8F]/70 leading-relaxed">{item.notes}</p>
                  )}

                  {item.isValidated && (
                    <div className="p-3 rounded-2xl bg-[#5087F7]/8 border border-[#5087F7]/20 text-[11px] text-[#120B8F]">
                      <span className="font-bold">
                        ✓ Revisión validada por {item.validatedBy} ({item.validatedAt})
                      </span>
                      {item.validationComment && (
                        <p className="text-[#120B8F]/75 mt-0.5">{item.validationComment}</p>
                      )}
                    </div>
                  )}

                  {/* PANEL INLINE DE VALIDACIÓN */}
                  {isReviewing ? (
                    <div className="pt-3 border-t border-[#BDC7D7]/50 space-y-3">
                      <input
                        type="text"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Observación de control procesal (opcional)..."
                        className="w-full bg-white border border-[#BDC7D7] rounded-xl px-3.5 py-2 text-xs text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
                      />
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReviewingId(null);
                            setReviewComment('');
                          }}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleConfirmValidation(item.id, reviewComment)}
                        >
                          Confirmar Validación
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-[#BDC7D7]/50 flex items-center justify-between gap-3">
                      <Link
                        to={`/cases/${item.caseNumber}`}
                        className="text-xs font-bold text-[#5087F7] hover:underline"
                      >
                        Abrir expediente &rarr;
                      </Link>

                      {item.isValidated ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleConfirmValidation(item.id)}
                        >
                          Reabrir término
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => setReviewingId(item.id)}
                        >
                          ✓ Registrar Revisión / Validación
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* COLUMNA DERECHA (5 COLS): CALENDARIO + NOTIFICACIONES */}
        <div className="xl:col-span-5 space-y-6 sticky top-6">
          <DeadlineCalendar
            deadlines={deadlines}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
          <DeadlineNotificationsPanel
            deadlines={deadlines}
            onQuickValidate={(id) => handleConfirmValidation(id)}
          />
        </div>
      </div>

      <NewDeadlineModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        availableCases={availableCases}
        defaultOfficer={user?.fullName || 'Insp. Carlos Mendoza'}
        defaultUnit={user?.unit || 'Policía Judicial'}
        onCreate={handleCreateDeadline}
      />
    </div>
  );
};

export default DeadlinesPage;
