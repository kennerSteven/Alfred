import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CityZone, GeoIncident, ZoneRiskSummary } from '../types/analytics.types.ts';
import { getRiskHeatColor } from '../utils/analytics.utils.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';

interface CrimeGeoMapProps {
  zones: CityZone[];
  incidents: GeoIncident[];
  zoneSummaries: ZoneRiskSummary[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

export const CrimeGeoMap: React.FC<CrimeGeoMapProps> = ({
  zones,
  incidents,
  zoneSummaries,
  selectedZoneId,
  onSelectZone,
}) => {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<GeoIncident | null>(
    incidents[0] || null
  );

  const summaryByZone = new Map(zoneSummaries.map((z) => [z.zoneId, z]));

  return (
    <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 shadow-sm space-y-5">
      {/* HEADER & CONTROLES DE CAPAS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#BDC7D7]/50 pb-4">
        <div>
          <h2 className="text-sm font-black text-[#120B8F]">
            Mapa Interactivo de Georreferenciación Delictiva
          </h2>
          <p className="text-[11px] text-[#120B8F]/65 mt-0.5">
            Distribución espacial por localidades, focos de calor y marcadores de intensidad
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setShowHeatmap((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
              showHeatmap
                ? 'bg-[#5087F7] text-white border-[#5087F7] shadow-2xs'
                : 'bg-[#F8FAFC] text-[#120B8F]/70 border-[#BDC7D7]/70 hover:border-[#5087F7]'
            }`}
          >
            Mapa de Calor
          </button>
          <button
            type="button"
            onClick={() => setShowMarkers((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
              showMarkers
                ? 'bg-[#120B8F] text-white border-[#120B8F] shadow-2xs'
                : 'bg-[#F8FAFC] text-[#120B8F]/70 border-[#BDC7D7]/70 hover:border-[#120B8F]'
            }`}
          >
            Marcadores ({incidents.length})
          </button>
        </div>
      </div>

      {/* CANVAS GEORREFERENCIADO SVG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#BDC7D7]/70 rounded-2xl p-3 relative overflow-hidden">
          <svg
            viewBox="0 0 800 500"
            className="w-full h-auto max-h-[430px] select-none"
            role="img"
            aria-label="Mapa georreferenciado de incidentes delictivos"
          >
            <defs>
              <radialGradient id="heatHigh" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E11D48" stopOpacity="0.58" />
                <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heatMedium" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
                <stop offset="60%" stopColor="#5087F7" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#5087F7" stopOpacity="0" />
              </radialGradient>
              <pattern id="geoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#BDC7D7"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* CUADRÍCULA CARTOGRÁFICA */}
            <rect width="800" height="500" fill="url(#geoGrid)" rx="16" />

            {/* VÍAS PRINCIPALES SIMULADAS */}
            <path
              d="M 120 80 L 680 430 M 540 35 L 480 465 M 95 255 L 735 250"
              stroke="#BDC7D7"
              strokeWidth="2"
              strokeDasharray="6 6"
              opacity="0.65"
            />

            {/* POLÍGONOS DE ZONAS / LOCALIDADES */}
            {zones.map((zone) => {
              const summary = summaryByZone.get(zone.id);
              const riskScore = summary?.riskScore ?? 12;
              const heat = getRiskHeatColor(riskScore);
              const isSelected = selectedZoneId === zone.id;

              return (
                <g
                  key={zone.id}
                  onClick={() => onSelectZone(isSelected ? 'TODAS' : zone.id)}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <polygon
                    points={zone.polygon}
                    fill={showHeatmap ? heat.fill : 'rgba(255, 255, 255, 0.85)'}
                    stroke={isSelected ? '#120B8F' : heat.stroke}
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                  <text
                    x={zone.centerX}
                    y={zone.centerY - 6}
                    textAnchor="middle"
                    className="fill-[#120B8F] font-bold"
                    style={{ fontSize: '12px' }}
                  >
                    {zone.name}
                  </text>
                  <text
                    x={zone.centerX}
                    y={zone.centerY + 10}
                    textAnchor="middle"
                    className="fill-[#120B8F]/60 font-semibold"
                    style={{ fontSize: '10px' }}
                  >
                    {zone.code} • Riesgo {riskScore}%
                  </text>
                </g>
              );
            })}

            {/* CAPA DE CALOR RADIAL POR INCIDENTE */}
            {showHeatmap &&
              incidents.map((inc) => (
                <circle
                  key={`heat-${inc.id}`}
                  cx={inc.mapX}
                  cy={inc.mapY}
                  r={inc.severity >= 9 ? 58 : 42}
                  fill={inc.severity >= 9 ? 'url(#heatHigh)' : 'url(#heatMedium)'}
                  pointerEvents="none"
                />
              ))}

            {/* MARCADORES INTERACTIVOS */}
            {showMarkers &&
              incidents.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                const fill =
                  inc.severity >= 9 ? '#E11D48' : inc.severity >= 7 ? '#F59E0B' : '#5087F7';

                return (
                  <g
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={inc.mapX}
                        cy={inc.mapY}
                        r={16}
                        fill="none"
                        stroke="#120B8F"
                        strokeWidth="2.5"
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      cx={inc.mapX}
                      cy={inc.mapY}
                      r={isSelected ? 10 : 8}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <text
                      x={inc.mapX}
                      y={inc.mapY + 3.5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      style={{ fontSize: '8.5px', fontWeight: 800 }}
                      pointerEvents="none"
                    >
                      {inc.severity}
                    </text>
                  </g>
                );
              })}
          </svg>

          {/* LEYENDA INFERIOR DEL MAPA */}
          <div className="mt-2 px-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#120B8F]/70">
            <div className="flex items-center space-x-3">
              <span className="inline-flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                <span>Severidad Alta (9-10)</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Severidad Media (7-8)</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5087F7]" />
                <span>Severidad Moderada (&lt;7)</span>
              </span>
            </div>
            <span>Haga clic en una zona o marcador para inspeccionar</span>
          </div>
        </div>

        {/* INSPECTOR LATERAL DEL MARCADOR SELECCIONADO */}
        <div className="lg:col-span-4 bg-[#F8FAFC] border border-[#BDC7D7]/70 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#BDC7D7]/50 pb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#120B8F]/60">
              Detalle Georreferenciado
            </span>
            {selectedIncident && (
              <Badge variant={selectedIncident.severity >= 9 ? 'red' : 'orange'}>
                Severidad {selectedIncident.severity}/10
              </Badge>
            )}
          </div>

          {selectedIncident ? (
            <div className="space-y-3 text-xs">
              <div>
                <Link
                  to={`/cases/${selectedIncident.caseNumber}`}
                  className="text-sm font-black text-[#5087F7] hover:underline block"
                >
                  Caso N° {selectedIncident.caseNumber}
                </Link>
                <span className="font-bold text-[#120B8F] block mt-0.5">
                  {selectedIncident.crimeType}
                </span>
              </div>

              <div className="bg-white rounded-xl p-3 border border-[#BDC7D7]/50 space-y-1.5">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#120B8F]/50 block">
                    Localidad y Dirección
                  </span>
                  <span className="font-semibold text-[#120B8F]">
                    {selectedIncident.zoneName} — {selectedIncident.address}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#120B8F]/50 block">
                    Coordenadas GPS
                  </span>
                  <span className="font-bold text-[#5087F7]">
                    {selectedIncident.lat.toFixed(4)}° N, {selectedIncident.lng.toFixed(4)}° W
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#120B8F]/50 block">
                    Fecha y Hora
                  </span>
                  <span className="font-semibold text-[#120B8F]">
                    {selectedIncident.date} • {selectedIncident.time} hrs
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-[#BDC7D7]/50 space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#120B8F]/50 block">
                  Sospechoso / Estructura
                </span>
                <span className="font-bold text-[#120B8F] block">
                  {selectedIncident.suspectName || 'Por identificar'}
                </span>
                <span className="text-[11px] text-[#120B8F]/70 block leading-relaxed mt-1">
                  {selectedIncident.modusOperandi}
                </span>
              </div>

              <Link
                to={`/cases/${selectedIncident.caseNumber}`}
                className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#5087F7] hover:bg-[#3f76e5] text-white text-xs font-bold transition-colors"
              >
                Abrir Expediente Completo &rarr;
              </Link>
            </div>
          ) : (
            <p className="text-xs text-[#120B8F]/60 py-8 text-center">
              Seleccione un marcador del mapa para ver sus coordenadas y modus operandi.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CrimeGeoMap;
