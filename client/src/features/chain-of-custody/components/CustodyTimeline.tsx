import React, { useState } from 'react';
import { CustodyEvent } from '../types/custody.types.ts';
import { ACTION_LABELS, UNIT_LABELS } from '../data/custody.mock.ts';
import { formatShortHash, verifyCustodyChain } from '../utils/crypto.utils.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';

interface CustodyTimelineProps {
  empCode: string;
  events: CustodyEvent[];
}

export const CustodyTimeline: React.FC<CustodyTimelineProps> = ({ empCode, events }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const verification = verifyCustodyChain(events);
  const ordered = [...events].sort((a, b) => a.sequence - b.sequence);

  const handleCopyHash = (eventId: string, hash: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hash).catch(() => {});
    }
    setCopiedId(eventId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      {/* BANNER DE VERIFICACIÓN CRIPTOGRÁFICA */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          verification.isValid
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
              verification.isValid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}
          >
            {verification.isValid ? '✓' : '!'}
          </div>
          <div>
            <p className="text-xs font-black">
              {verification.isValid
                ? `Cadena de Custodia Íntegra — ${empCode}`
                : `Anomalía detectada en el eslabón #${verification.brokenAtSequence}`}
            </p>
            <p className="text-[11px] opacity-80">
              {verification.verifiedCount} registros encadenados con sello criptográfico SHA-256 verificable
            </p>
          </div>
        </div>

        <Badge variant={verification.isValid ? 'green' : 'red'}>
          {verification.isValid ? 'SHA-256 Verificado' : 'Integridad Comprometida'}
        </Badge>
      </div>

      {/* LÍNEA DE TIEMPO CRONOLÓGICA */}
      <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-0.5 before:bg-[#BDC7D7]/70">
        {ordered.map((evt, index) => {
          const isLatest = index === ordered.length - 1;
          const formattedDate = evt.timestamp.replace('T', ' • ').slice(0, 19);

          return (
            <div key={evt.id} className="relative">
              {/* NODO CIRCULAR */}
              <div
                className={`absolute -left-6 top-4 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black shadow-2xs ${
                  isLatest
                    ? 'bg-[#5087F7] border-white text-white ring-4 ring-[#5087F7]/20'
                    : 'bg-white border-[#120B8F] text-[#120B8F]'
                }`}
              >
                {evt.sequence}
              </div>

              <div className="bg-[#F8FAFC] border border-[#BDC7D7]/70 rounded-2xl p-4 sm:p-5 space-y-3 hover:border-[#5087F7]/50 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-[#120B8F]">
                        {ACTION_LABELS[evt.actionType]}
                      </span>
                      <Badge variant={isLatest ? 'blue' : 'lightBlue'} className="text-[10px]">
                        {UNIT_LABELS[evt.unit]}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[#120B8F]/65 font-semibold mt-1">
                      {formattedDate} hrs • {evt.officerName} ({evt.officerBadge})
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3 border border-[#BDC7D7]/50">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 block">
                      Origen / Ubicación
                    </span>
                    <span className="font-semibold text-[#120B8F]">{evt.location}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#120B8F]/50 block">
                      Destino / Custodia Actual
                    </span>
                    <span className="font-semibold text-[#120B8F]">{evt.destination}</span>
                  </div>
                </div>

                {evt.observations && (
                  <p className="text-xs text-[#120B8F]/75 leading-relaxed">
                    <span className="font-bold text-[#120B8F]">Observaciones: </span>
                    {evt.observations}
                  </p>
                )}

                {/* REGISTRO CRIPTOGRÁFICO SHA-256 */}
                <div className="pt-2 border-t border-[#BDC7D7]/50 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="font-black text-[#120B8F]/60 uppercase text-[10px] shrink-0">
                      Hash SHA-256:
                    </span>
                    <code className="px-2 py-0.5 rounded-lg bg-white border border-[#BDC7D7]/60 text-[#5087F7] font-bold truncate">
                      {formatShortHash(evt.sha256Hash)}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyHash(evt.id, evt.sha256Hash)}
                    className="text-[11px] font-bold text-[#120B8F]/70 hover:text-[#5087F7] cursor-pointer shrink-0"
                  >
                    {copiedId === evt.id ? '✓ Hash copiado' : 'Copiar hash completo'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CustodyTimeline;
