import React, { useMemo, useState } from 'react';
import {
  CITY_ZONES,
  CRIME_CATEGORIES,
  GEO_INCIDENTS,
  LINK_EDGES,
  LINK_NODES,
} from '../data/analytics.mock.ts';
import { AnalyticsFilters, CrimeCategory } from '../types/analytics.types.ts';
import {
  buildZoneRiskSummaries,
  filterGeoIncidents,
  getRiskHeatColor,
} from '../utils/analytics.utils.ts';
import { CrimeGeoMap } from '../components/CrimeGeoMap.tsx';
import { LinkAnalysisGraph } from '../components/LinkAnalysisGraph.tsx';
import { Badge } from '../../../shared/components/ui/Badge.tsx';

export const AnalyticsPage: React.FC = () => {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    crimeType: 'TODOS',
    zoneId: 'TODAS',
    dateFrom: '2026-01-01',
    dateTo: '2026-12-31',
  });

  const filteredIncidents = useMemo(
    () => filterGeoIncidents(GEO_INCIDENTS, filters),
    [filters]
  );

  const zoneSummaries = useMemo(
    () => buildZoneRiskSummaries(CITY_ZONES, filteredIncidents),
    [filteredIncidents]
  );

  const topHotspot = zoneSummaries[0];
  const avgRiskIndex = useMemo(() => {
    if (zoneSummaries.length === 0) return 0;
    return Math.round(
      zoneSummaries.reduce((sum, z) => sum + z.riskScore, 0) / zoneSummaries.length
    );
  }, [zoneSummaries]);

  const highRiskZonesCount = useMemo(
    () => zoneSummaries.filter((z) => z.riskScore >= 75).length,
    [zoneSummaries]
  );

  const handleResetFilters = () => {
    setFilters({
      crimeType: 'TODOS',
      zoneId: 'TODAS',
      dateFrom: '2026-01-01',
      dateTo: '2026-12-31',
    });
  };

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#120B8F] tracking-tight">
            Analítica Predictiva y Georreferenciación Delictiva
          </h1>
          <p className="text-xs text-[#120B8F]/70 mt-1">
            Focos de calor urbano, índices predictivos por localidad y red de vínculos criminales
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetFilters}
          className="px-4 py-2 rounded-xl border border-[#BDC7D7]/80 bg-white hover:border-[#5087F7] text-xs font-bold text-[#120B8F] transition-colors cursor-pointer shrink-0"
        >
          Restablecer Filtros
        </button>
      </div>

      {/* BARRA DE FILTROS ANALÍTICOS */}
      <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/60 block">
            Tipo de Delito
          </label>
          <select
            value={filters.crimeType}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                crimeType: e.target.value as CrimeCategory | 'TODOS',
              }))
            }
            className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
          >
            <option value="TODOS">Todos los delitos</option>
            {CRIME_CATEGORIES.map((crime) => (
              <option key={crime} value={crime}>
                {crime}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/60 block">
            Zona / Localidad
          </label>
          <select
            value={filters.zoneId}
            onChange={(e) => setFilters((prev) => ({ ...prev, zoneId: e.target.value }))}
            className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
          >
            <option value="TODAS">Todas las localidades</option>
            {CITY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.code})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/60 block">
            Fecha Desde
          </label>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
            className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/60 block">
            Fecha Hasta
          </label>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
            className="w-full bg-[#F8FAFC] border border-[#BDC7D7]/80 rounded-xl px-3 py-2 text-xs font-semibold text-[#120B8F] focus:outline-none focus:border-[#5087F7]"
          />
        </div>
      </div>

      {/* MÉTRICAS PREDICTIVAS CLAVE */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-rose-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block">
            Foco Crítico Principal
          </span>
          <span className="text-xl font-black text-[#120B8F] block mt-1 truncate">
            {topHotspot?.zoneName || 'N/A'}
          </span>
          <span className="text-[11px] text-rose-600 font-bold block mt-1">
            Índice predictivo {topHotspot?.riskScore ?? 0}% • {topHotspot?.incidentCount ?? 0} hechos
          </span>
        </div>

        <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5087F7] block">
            Casos Georreferenciados
          </span>
          <span className="text-3xl font-black text-[#120B8F] block mt-1">
            {filteredIncidents.length}
          </span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            En {highRiskZonesCount} zonas en alerta alta
          </span>
        </div>

        <div className="bg-white border border-amber-200 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">
            Riesgo Urbano Promedio
          </span>
          <span className="text-3xl font-black text-amber-600 block mt-1">{avgRiskIndex}%</span>
          <span className="text-[11px] text-[#120B8F]/60 block mt-1">
            Proyección delictiva 14 días
          </span>
        </div>

        <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#120B8F]/60 block">
            Vínculos Correlacionados
          </span>
          <span className="text-3xl font-black text-[#120B8F] block mt-1">
            {LINK_EDGES.length}
          </span>
          <span className="text-[11px] text-emerald-700 font-bold block mt-1">
            {LINK_NODES.length} nodos activos en grafo
          </span>
        </div>
      </div>

      {/* MAPA INTERACTIVO Y CALOR */}
      <CrimeGeoMap
        zones={CITY_ZONES}
        incidents={filteredIncidents}
        zoneSummaries={zoneSummaries}
        selectedZoneId={filters.zoneId}
        onSelectZone={(zoneId) => setFilters((prev) => ({ ...prev, zoneId }))}
      />

      {/* RED DE VÍNCULOS INTERACTIVA */}
      <LinkAnalysisGraph nodes={LINK_NODES} edges={LINK_EDGES} />

      {/* RANKING PREDICTIVO POR LOCALIDAD */}
      <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="border-b border-[#BDC7D7]/50 pb-3">
          <h2 className="text-sm font-black text-[#120B8F]">
            Matriz Predictiva de Riesgo por Localidad
          </h2>
          <p className="text-[11px] text-[#120B8F]/65 mt-0.5">
            Priorización operativa para despliegue de patrullaje y policía judicial
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#BDC7D7]/60 text-[10px] font-black uppercase tracking-wider text-[#120B8F]/55">
                <th className="py-2.5 px-3">Localidad</th>
                <th className="py-2.5 px-3">Incidentes</th>
                <th className="py-2.5 px-3">Delito Predominante</th>
                <th className="py-2.5 px-3">Índice Predictivo</th>
                <th className="py-2.5 px-3">Nivel de Alerta</th>
                <th className="py-2.5 px-3 text-right">Tendencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#BDC7D7]/40 text-xs">
              {zoneSummaries.map((zone) => {
                const heat = getRiskHeatColor(zone.riskScore);
                return (
                  <tr
                    key={zone.zoneId}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        zoneId: prev.zoneId === zone.zoneId ? 'TODAS' : zone.zoneId,
                      }))
                    }
                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 font-black text-[#120B8F]">
                      {zone.zoneName}{' '}
                      <span className="text-[10px] font-semibold text-[#120B8F]/50">
                        ({zone.zoneCode})
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-[#120B8F]">{zone.incidentCount}</td>
                    <td className="py-3 px-3 text-[#120B8F]/80 font-medium">
                      {zone.dominantCrime}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-24 h-2 rounded-full bg-[#BDC7D7]/40 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${zone.riskScore}%`,
                              backgroundColor: heat.stroke,
                            }}
                          />
                        </div>
                        <span className="font-black text-[#120B8F]">{zone.riskScore}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={heat.badgeVariant}>{heat.label}</Badge>
                    </td>
                    <td className="py-3 px-3 text-right font-bold">
                      {zone.predictedTrend === 'ALZA' ? (
                        <span className="text-rose-600">▲ Al alza</span>
                      ) : zone.predictedTrend === 'ESTABLE' ? (
                        <span className="text-amber-600">● Estable</span>
                      ) : (
                        <span className="text-emerald-600">▼ En descenso</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
