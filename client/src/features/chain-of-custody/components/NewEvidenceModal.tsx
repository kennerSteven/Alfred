import React, { useState } from 'react';
import { Modal } from '../../../shared/components/ui/Modal.tsx';
import { InputField } from '../../../shared/components/forms/InputField.tsx';
import { SelectField } from '../../../shared/components/forms/SelectField.tsx';
import { Button } from '../../../shared/components/ui/Button.tsx';
import {
  CustodyUnit,
  EvidenceCategory,
  NewEvidenceInput,
} from '../types/custody.types.ts';
import { CATEGORY_LABELS, UNIT_LABELS } from '../data/custody.mock.ts';

interface NewEvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableCases: Array<{ caseNumber: string; crimeType: string }>;
  defaultOfficerName: string;
  defaultOfficerBadge: string;
  onCreateEvidence: (input: NewEvidenceInput) => Promise<void>;
}

export const NewEvidenceModal: React.FC<NewEvidenceModalProps> = ({
  isOpen,
  onClose,
  availableCases,
  defaultOfficerName,
  defaultOfficerBadge,
  onCreateEvidence,
}) => {
  const [caseNumber, setCaseNumber] = useState(availableCases[0]?.caseNumber || '2026-04823');
  const [category, setCategory] = useState<EvidenceCategory>('DIGITAL_AUDIOVISUAL');
  const [unit, setUnit] = useState<CustodyUnit>('SIJIN');
  const [description, setDescription] = useState('');
  const [sealNumber, setSealNumber] = useState('');
  const [location, setLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [observations, setObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const caseOptions = availableCases.map((c) => ({
    value: c.caseNumber,
    label: `Caso ${c.caseNumber} — ${c.crimeType}`,
  }));

  const categoryOptions = (Object.keys(CATEGORY_LABELS) as EvidenceCategory[]).map((key) => ({
    value: key,
    label: CATEGORY_LABELS[key],
  }));

  const unitOptions = (Object.keys(UNIT_LABELS) as CustodyUnit[]).map((key) => ({
    value: key,
    label: UNIT_LABELS[key],
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !location.trim() || !destination.trim()) {
      setError('Complete la descripción del EMP, el lugar de recolección y el destino inicial.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const matched = availableCases.find((c) => c.caseNumber === caseNumber);
      await onCreateEvidence({
        caseNumber,
        crimeType: matched?.crimeType || 'Hurto Calificado',
        category,
        description: description.trim(),
        sealNumber: sealNumber.trim(),
        officerName: defaultOfficerName,
        officerBadge: defaultOfficerBadge,
        unit,
        location: location.trim(),
        destination: destination.trim(),
        observations: observations.trim(),
      });
      setDescription('');
      setSealNumber('');
      setLocation('');
      setDestination('');
      setObservations('');
      onClose();
    } catch {
      setError('No se pudo registrar el Elemento Material Probatorio.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Nuevo Elemento Material Probatorio (EMP)"
      subtitle="Inicie la cadena de custodia digital con generación automática de sello SHA-256"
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
            label="Expediente Asociado"
            options={caseOptions}
            value={caseNumber}
            onChange={(e) => setCaseNumber(e.target.value)}
          />
          <SelectField
            label="Categoría del EMP / EF"
            options={categoryOptions}
            value={category}
            onChange={(e) => setCategory(e.target.value as EvidenceCategory)}
          />
        </div>

        <InputField
          label="Descripción Técnica del Elemento"
          placeholder="Ej. Memoria USB Kingston 64GB con respaldo de circuito cerrado"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Número de Precinto / Rótulo FPJ-7"
            placeholder="Ej. PREC-9410-CO (opcional, autogenerado)"
            value={sealNumber}
            onChange={(e) => setSealNumber(e.target.value)}
          />
          <SelectField
            label="Unidad que Recolecta"
            options={unitOptions}
            value={unit}
            onChange={(e) => setUnit(e.target.value as CustodyUnit)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Lugar de Recolección"
            placeholder="Dirección o punto exacto de la escena"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <InputField
            label="Destino Inicial de Custodia"
            placeholder="Ej. Almacén Transitorio SIJIN / Laboratorio CTI"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <InputField
          label="Observaciones Iniciales"
          placeholder="Condiciones de hallazgo, embalaje y preservación"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />

        <div className="pt-4 border-t border-[#BDC7D7]/60 flex items-center justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
            Crear Registro EMP con SHA-256
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default NewEvidenceModal;
