import React, { useState } from 'react';
import { Modal } from '../../../shared/components/ui/Modal.tsx';
import { InputField } from '../../../shared/components/forms/InputField.tsx';
import { SelectField } from '../../../shared/components/forms/SelectField.tsx';
import { Button } from '../../../shared/components/ui/Button.tsx';
import { CreateDeadlineInput, ProceduralStage } from '../types/deadline.types.ts';
import { STAGE_LABELS, toISODateString } from '../utils/deadline.utils.ts';

interface NewDeadlineModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableCases: Array<{ caseNumber: string; crimeType: string }>;
  defaultOfficer: string;
  defaultUnit: string;
  onCreate: (input: CreateDeadlineInput) => void;
}

export const NewDeadlineModal: React.FC<NewDeadlineModalProps> = ({
  isOpen,
  onClose,
  availableCases,
  defaultOfficer,
  defaultUnit,
  onCreate,
}) => {
  const [caseNumber, setCaseNumber] = useState(availableCases[0]?.caseNumber || '2026-04823');
  const [stage, setStage] = useState<ProceduralStage>('INDAGACION');
  const [title, setTitle] = useState('');
  const [legalBasis, setLegalBasis] = useState('');
  const [startDate, setStartDate] = useState(toISODateString(new Date()));
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const stageOptions = (Object.keys(STAGE_LABELS) as ProceduralStage[]).map((key) => ({
    value: key,
    label: STAGE_LABELS[key],
  }));

  const caseOptions = availableCases.map((c) => ({
    value: c.caseNumber,
    label: `Caso ${c.caseNumber} — ${c.crimeType}`,
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) {
      setError('Complete la actuación procesal y la fecha límite de vencimiento.');
      return;
    }

    const selectedCase = availableCases.find((c) => c.caseNumber === caseNumber);
    onCreate({
      caseNumber,
      crimeType: selectedCase?.crimeType || 'Hurto Calificado',
      title: title.trim(),
      stage,
      legalBasis: legalBasis.trim() || 'Ley 906 de 2004 — Control de términos procesales',
      startDate,
      dueDate,
      responsibleUnit: defaultUnit || 'Policía Judicial / Fiscalía',
      assignedOfficer: defaultOfficer || 'Funcionario Responsable',
      notes: notes.trim() || undefined,
    });

    setTitle('');
    setLegalBasis('');
    setDueDate('');
    setNotes('');
    setError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Plazo o Término Procesal"
      subtitle="Vincule una fecha límite legal a un expediente para activar alertas automáticas"
      maxWidth="2xl"
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Expediente Vinculado"
            options={caseOptions}
            value={caseNumber}
            onChange={(e) => setCaseNumber(e.target.value)}
          />
          <SelectField
            label="Etapa Procesal"
            options={stageOptions}
            value={stage}
            onChange={(e) => setStage(e.target.value as ProceduralStage)}
          />
        </div>

        <InputField
          label="Actuación o Diligencia"
          placeholder="Ej. Presentación de escrito de acusación o control posterior de EMP"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <InputField
          label="Fundamento Legal"
          placeholder="Ej. Art. 175 CPP (Ley 906 de 2004) — Término 90 días"
          value={legalBasis}
          onChange={(e) => setLegalBasis(e.target.value)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Fecha de Inicio"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <InputField
            label="Fecha Límite de Vencimiento"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <InputField
          label="Observaciones (Opcional)"
          placeholder="Detalle del despacho judicial o riesgo procesal asociado"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="pt-4 border-t border-[#BDC7D7]/60 flex items-center justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="lg">
            Guardar Término Procesal
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default NewDeadlineModal;
