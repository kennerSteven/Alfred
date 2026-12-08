import React, { useState } from 'react';
import { Modal } from '../../../shared/components/ui/Modal.tsx';
import { InputField } from '../../../shared/components/forms/InputField.tsx';
import { SelectField } from '../../../shared/components/forms/SelectField.tsx';
import { Button } from '../../../shared/components/ui/Button.tsx';
import {
  CustodyActionType,
  CustodyUnit,
  NewCustodyEventInput,
} from '../types/custody.types.ts';
import { ACTION_LABELS, UNIT_LABELS } from '../data/custody.mock.ts';

interface AddCustodyEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  evidenceId: string;
  empCode: string;
  currentLocation: string;
  defaultOfficerName: string;
  defaultOfficerBadge: string;
  onAddEvent: (input: NewCustodyEventInput) => Promise<void>;
}

export const AddCustodyEventModal: React.FC<AddCustodyEventModalProps> = ({
  isOpen,
  onClose,
  evidenceId,
  empCode,
  currentLocation,
  defaultOfficerName,
  defaultOfficerBadge,
  onAddEvent,
}) => {
  const [actionType, setActionType] = useState<CustodyActionType>('TRASLADO');
  const [unit, setUnit] = useState<CustodyUnit>('CTI');
  const [officerName, setOfficerName] = useState(defaultOfficerName);
  const [officerBadge, setOfficerBadge] = useState(defaultOfficerBadge);
  const [location, setLocation] = useState(currentLocation);
  const [destination, setDestination] = useState('');
  const [observations, setObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actionOptions = (Object.keys(ACTION_LABELS) as CustodyActionType[]).map((key) => ({
    value: key,
    label: ACTION_LABELS[key],
  }));

  const unitOptions = (Object.keys(UNIT_LABELS) as CustodyUnit[]).map((key) => ({
    value: key,
    label: UNIT_LABELS[key],
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerName.trim() || !destination.trim()) {
      setError('Ingrese el funcionario receptor y la ubicación de destino.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onAddEvent({
        evidenceId,
        actionType,
        officerName: officerName.trim(),
        officerBadge: officerBadge.trim() || 'ID-OFICIAL',
        unit,
        timestamp: new Date().toISOString().slice(0, 19),
        location: location.trim() || currentLocation,
        destination: destination.trim(),
        observations:
          observations.trim() ||
          'Transferencia registrada verificando integridad del embalaje y rótulo FPJ-7.',
      });
      setDestination('');
      setObservations('');
      onClose();
    } catch {
      setError('No se pudo registrar el evento en la cadena de custodia.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Registrar Evento en Cadena — ${empCode}`}
      subtitle="Se generará automáticamente un hash SHA-256 encadenado al último eslabón"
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
            label="Tipo de Actuación / Transferencia"
            options={actionOptions}
            value={actionType}
            onChange={(e) => setActionType(e.target.value as CustodyActionType)}
          />
          <SelectField
            label="Unidad / Entidad Receptora"
            options={unitOptions}
            value={unit}
            onChange={(e) => setUnit(e.target.value as CustodyUnit)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Funcionario Responsable"
            placeholder="Nombre y cargo del funcionario"
            value={officerName}
            onChange={(e) => setOfficerName(e.target.value)}
          />
          <InputField
            label="Placa / Código Institucional"
            placeholder="Ej. CTI-4421 o IP-88412"
            value={officerBadge}
            onChange={(e) => setOfficerBadge(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Ubicación de Origen"
            placeholder="Lugar desde donde se entrega el EMP"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <InputField
            label="Ubicación de Destino"
            placeholder="Ej. Laboratorio Balística DIJIN — Bóveda 3"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <InputField
          label="Observaciones de Estado y Precinto"
          placeholder="Estado del sellado, temperatura, cadena de frío o notas de entrega"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />

        <div className="pt-4 border-t border-[#BDC7D7]/60 flex items-center justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
            Sellar Evento con SHA-256
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddCustodyEventModal;
