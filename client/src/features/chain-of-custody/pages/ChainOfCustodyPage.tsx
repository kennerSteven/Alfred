import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth.ts';
import caseService from '../../cases/services/case.service.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';
import { Button } from '../../../shared/components/ui/Button.tsx';
import custodyService from '../services/custody.service.ts';
import {
  EvidenceItem,
  NewCustodyEventInput,
  NewEvidenceInput,
} from '../types/custody.types.ts';
import { CATEGORY_LABELS, UNIT_LABELS } from '../data/custody.mock.ts';
import { verifyCustodyChain } from '../utils/crypto.utils.ts';
import { CustodyTimeline } from '../components/CustodyTimeline.tsx';
import { AddCustodyEventModal } from '../components/AddCustodyEventModal.tsx';
import { NewEvidenceModal } from '../components/NewEvidenceModal.tsx';

export const ChainOfCustodyPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCaseParam = searchParams.get('case') || 'TODOS';

  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>(() => custodyService.getAll());
  const [availableCases, setAvailableCases] = useState<Array<{ caseNumber: string; crimeType: string }>>([
    { caseNumber: '2026-04823', crimeType: 'Hurto Calificado' },
    { caseNumber: '2026-04790', crimeType: 'Extorsión' },
    { caseNumber: '2026-04611', crimeType: 'Homicidio' },
    { caseNumber: '2026-01149', crimeType: 'Hurto Calificado' },
  ]);

  const [caseFilter, setCaseFilter] = useState<string>(initialCaseParam);
  const [search, setSearch] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(() => evidenceItems[0]?.id || '');
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isNewEvidenceOpen, setIsNewEvidenceOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    caseService
      .listCases()
      .then((cases) => {
        if (cases.length > 0) {
          setAvailableCases(cases.map((c) => ({ caseNumber: c.caseNumber, crimeType: c.crimeType })));
        }
      })
      .catch(() => {});
  }, []);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const uniqueCases = useMemo(() => {
    const set = new Set<string>(availableCases.map((c) => c.caseNumber));
    evidenceItems.forEach((e) => set.add(e.caseNumber));
    return Array.from(set).sort();
  }, [availableCases, evidenceItems]);

  const filteredItems = useMemo(() => {
    return evidenceItems.filter((item) => {
      if (caseFilter !== 'TODOS' && item.caseNumber !== caseFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.empCode.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.caseNumber.toLowerCase().includes(q) ||
          item.sealNumber.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [evidenceItems, caseFilter, search]);

  const selectedEvidence = useMemo(() => {
    return (
      filteredItems.find((item) => item.id === selectedId) ||
      filteredItems[0] ||
      null
    );
  }, [filteredItems, selectedId]);

  const metrics = useMemo(() => {
    const totalEvents = evidenceItems.reduce((sum, i) => sum + i.events.length, 0);
    const verifiedCount = evidenceItems.filter((i) => verifyCustodyChain(i.events).isValid).length;
    const inLab = evidenceItems.filter((i) => i.status === 'EN_LABORATORIO').length;
    return {
      totalEmps: evidenceItems.length,
      totalEvents,
      verifiedCount,
      inLab,
    };
  }, [evidenceItems]);

  const handleCreateEvidence = async (input: NewEvidenceInput) => {
    const created = await custodyService.registerEvidence(input);
    const all = custodyService.getAll();
    setEvidenceItems(all);
    setSelectedId(created.id);
    showFeedback(`Elemento ${created.empCode} registrado y sellado con hash SHA-256.`);
  };

  const handleAddEvent = async (input: NewCustodyEventInput) => {
    const updated = await custodyService.appendCustodyEvent(input);
    if (updated) {
      setEvidenceItems(custodyService.getAll());
      setSelectedId(updated.id);
      showFeedback(`Nuevo eslabón #${updated.events.length} registrado en ${updated.empCode}.`);
    }
  };

  const statusBadge = (status: EvidenceItem['status']) => {
    if (status === 'EN_FISCALIA') return { label: 'En Fiscalía', variant: 'green' as const };
    if (status === 'EN_LABORATORIO') return { label: 'En Laboratorio', variant: 'orange' as const };
    if (status === 'PRESENTADO_JUICIO') return { label: 'En Juicio Oral', variant: 'darkBlue' as const };
    return { label: 'En Custodia', variant: 'lightBlue' as const };
  };

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#120B8F] tracking-tight">
            Cadena de Custodia Digital y Trazabilidad EMP
          </h1>
          <p className="text-xs text-[#120B8F]/70 mt-1">
            Control inmutable del ciclo de vida de Elementos Materiales Probatorios con sellado criptográfico SHA-256
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => setIsNewEvidenceOpen(true)}
          className="shrink-0"
        >
          + Registrar Nuevo EMP
        </Button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
          ✓ {feedback}
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#120B8F]/60 block">
            EMP Registrados
          </span>
          <span className="text-3xl font-black text-[#120B8F] block mt-1">{metrics.totalEmps}</span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">Evidencias bajo trazabilidad</span>
        </div>

        <div className="bg-white border border-emerald-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            Cadenas Íntegras
          </span>
          <span className="text-3xl font-black text-emerald-700 block mt-1">
            {metrics.verifiedCount}/{metrics.totalEmps}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">Verificación SHA-256 activa</span>
        </div>

        <div className="bg-white border border-amber-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">
            En Peritaje / Lab
          </span>
          <span className="text-3xl font-black text-amber-600 block mt-1">{metrics.inLab}</span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">DIJIN, CTI y Medicina Legal</span>
        </div>

        <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5087F7] block">
            Transferencias Totales
          </span>
          <span className="text-3xl font-black text-[#120B8F] block mt-1">{metrics.totalEvents}</span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">Eslabones cronológicos FPJ-8</span>
        </div>
      </div>

      {/* FILTROS */}
      <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por código EMP, precinto o descripción..."
          className="md:col-span-2 w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-4 py-2 text-xs text-[#120B8F] placeholder-[#120B8F]/40 focus:outline-none focus:border-[#5087F7]"
        />

        <select
          value={caseFilter}
          onChange={(e) => setCaseFilter(e.target.value)}
          className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
        >
          <option value="TODOS">Todos los expedientes</option>
          {uniqueCases.map((c) => (
            <option key={c} value={c}>
              Caso N° {c}
            </option>
          ))}
        </select>
      </div>

      {/* MASTER-DETAIL: LISTA DE EMP A LA IZQUIERDA + LÍNEA DE TIEMPO A LA DERECHA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LISTA DE EMP (5 COLS) */}
        <div className="lg:col-span-5 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-8 text-center text-xs text-[#120B8F]/65">
              No hay elementos probatorios que coincidan con el filtro actual.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isSelected = selectedEvidence?.id === item.id;
              const badge = statusBadge(item.status);
              const valid = verifyCustodyChain(item.events).isValid;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-5 rounded-3xl border transition-all space-y-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#5087F7] shadow-md ring-2 ring-[#5087F7]/15'
                      : 'bg-white border-[#BDC7D7]/70 hover:border-[#5087F7]/60 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#5087F7]">{item.empCode}</span>
                    <Badge variant={badge.variant} className="text-[10px]">
                      {badge.label}
                    </Badge>
                  </div>

                  <p className="text-xs font-bold text-[#120B8F] leading-snug line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#120B8F]/65">
                    <span>Caso {item.caseNumber} • {item.sealNumber}</span>
                    <span className={`font-bold ${valid ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {valid ? '✓ SHA-256 OK' : '! Alerta'} • {item.events.length} pasos
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* DETALLE Y TIMELINE (7 COLS) */}
        <div className="lg:col-span-7">
          {selectedEvidence ? (
            <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 sm:p-7 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#BDC7D7]/60">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-[#5087F7]/12 text-[#5087F7]">
                      {selectedEvidence.empCode}
                    </span>
                    <Link
                      to={`/cases/${selectedEvidence.caseNumber}`}
                      className="text-xs font-bold text-[#120B8F] hover:text-[#5087F7] hover:underline"
                    >
                      Expediente {selectedEvidence.caseNumber}
                    </Link>
                    <span className="text-[11px] text-[#120B8F]/60">
                      • {CATEGORY_LABELS[selectedEvidence.category]}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-[#120B8F] leading-snug">
                    {selectedEvidence.description}
                  </h2>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddEventOpen(true)}
                  className="shrink-0"
                >
                  + Registrar Transferencia
                </Button>
              </div>

              {/* FICHA RESUMEN DEL EMP */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#BDC7D7]/50">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 block">
                    Precinto / Rótulo
                  </span>
                  <span className="font-black text-[#120B8F] mt-0.5 block">
                    {selectedEvidence.sealNumber}
                  </span>
                </div>
                <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#BDC7D7]/50">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 block">
                    Unidad Custodia Actual
                  </span>
                  <span className="font-bold text-[#120B8F] mt-0.5 block">
                    {UNIT_LABELS[selectedEvidence.currentUnit]}
                  </span>
                </div>
                <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#BDC7D7]/50">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 block">
                    Ubicación Actual
                  </span>
                  <span className="font-bold text-[#120B8F] mt-0.5 block">
                    {selectedEvidence.currentLocation}
                  </span>
                </div>
              </div>

              {/* TIMELINE CRONOLÓGICO */}
              <CustodyTimeline
                empCode={selectedEvidence.empCode}
                events={selectedEvidence.events}
              />
            </div>
          ) : (
            <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-12 text-center text-xs text-[#120B8F]/60">
              Seleccione un Elemento Material Probatorio para visualizar su cadena de custodia digital.
            </div>
          )}
        </div>
      </div>

      {/* MODALES */}
      {selectedEvidence && (
        <AddCustodyEventModal
          isOpen={isAddEventOpen}
          onClose={() => setIsAddEventOpen(false)}
          evidenceId={selectedEvidence.id}
          empCode={selectedEvidence.empCode}
          currentLocation={selectedEvidence.currentLocation}
          defaultOfficerName={user?.fullName || 'Insp. Carlos Mendoza'}
          defaultOfficerBadge={user?.badgeNumber || 'IP-88412'}
          onAddEvent={handleAddEvent}
        />
      )}

      <NewEvidenceModal
        isOpen={isNewEvidenceOpen}
        onClose={() => setIsNewEvidenceOpen(false)}
        availableCases={availableCases}
        defaultOfficerName={user?.fullName || 'Insp. Carlos Mendoza'}
        defaultOfficerBadge={user?.badgeNumber || 'IP-88412'}
        onCreateEvidence={handleCreateEvidence}
      />
    </div>
  );
};

export default ChainOfCustodyPage;
