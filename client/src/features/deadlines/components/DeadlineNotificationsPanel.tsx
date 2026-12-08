import React from 'react';
import { Link } from 'react-router-dom';
import { EnrichedDeadline } from '../types/deadline.types.ts';
import { Badge } from '../../../shared/components/ui/Badge.tsx';
import { formatRemainingLabel, URGENCY_CONFIG } from '../utils/deadline.utils.ts';

interface DeadlineNotificationsPanelProps {
  deadlines: EnrichedDeadline[];
  onQuickValidate: (id: string) => void;
}

export const DeadlineNotificationsPanel: React.FC<DeadlineNotificationsPanelProps> = ({
  deadlines,
  onQuickValidate,
}) => {
  const priorityItems = deadlines
    .filter((d) => !d.isValidated && (d.urgency === 'VENCIDO' || d.urgency === 'CRITICO' || d.urgency === 'PROXIMO'))
    .slice(0, 5);

  return (
    <div className="bg-white border border-[#BDC7D7]/70 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-[#BDC7D7]/50 pb-3">
        <div>
          <h2 className="text-sm font-black text-[#120B8F]">
            Notificaciones de Alerta Temprana
          </h2>
          <p className="text-[11px] text-[#120B8F]/60">
            Actividades prioritarias para prevenir vencimientos
          </p>
        </div>
        <Badge variant={priorityItems.length > 0 ? 'red' : 'green'}>
          {priorityItems.length} pendientes
        </Badge>
      </div>

      {priorityItems.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#120B8F]/65">
          No hay alertas críticas ni próximas a vencer pendientes de revisión.
        </div>
      ) : (
        <div className="space-y-3">
          {priorityItems.map((item) => {
            const cfg = URGENCY_CONFIG[item.urgency];
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border ${cfg.cardBorder} ${cfg.cardBg} space-y-2 transition-all`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/cases/${item.caseNumber}`}
                    className="text-[11px] font-black text-[#5087F7] hover:underline"
                  >
                    Caso {item.caseNumber}
                  </Link>
                  <Badge variant={cfg.badgeVariant} className="text-[10px]">
                    {formatRemainingLabel(item.daysRemaining, item.isValidated)}
                  </Badge>
                </div>

                <p className="text-xs font-bold text-[#120B8F] leading-snug">
                  {item.title}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-[#120B8F]/65 truncate max-w-[60%]">
                    {item.assignedOfficer}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickValidate(item.id)}
                    className="text-[11px] font-bold text-[#120B8F] hover:text-[#5087F7] bg-white px-2.5 py-1 rounded-lg border border-[#BDC7D7]/70 hover:border-[#5087F7] transition-colors cursor-pointer"
                  >
                    ✓ Marcar revisado
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeadlineNotificationsPanel;
