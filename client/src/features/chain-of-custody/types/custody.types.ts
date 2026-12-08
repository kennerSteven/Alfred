export type CustodyUnit =
  | 'SIJIN'
  | 'CTI'
  | 'FISCALIA'
  | 'MEDICINA_LEGAL'
  | 'PERITO_LAB'
  | 'ALMACEN_EVIDENCIAS';

export type CustodyActionType =
  | 'RECOLECCION'
  | 'EMBALAJE_ROTULADO'
  | 'TRASLADO'
  | 'ANALISIS_PERICIAL'
  | 'CUSTODIA_ALMACEN'
  | 'ENTREGA_FISCALIA';

export type EvidenceCategory =
  | 'DIGITAL_AUDIOVISUAL'
  | 'BALISTICA_ARMAS'
  | 'BIOLOGICA_FORENSE'
  | 'DOCUMENTAL_FINANCIERA'
  | 'ESTUPEFACIENTES'
  | 'HUELLAS_TRAZAS';

export interface CustodyEvent {
  id: string;
  sequence: number;
  actionType: CustodyActionType;
  officerName: string;
  officerBadge: string;
  unit: CustodyUnit;
  timestamp: string; // ISO string
  location: string;
  destination: string;
  observations: string;
  previousHash: string;
  sha256Hash: string;
}

export interface EvidenceItem {
  id: string;
  empCode: string; // Ej: EMP-2026-04823-01
  caseNumber: string;
  crimeType: string;
  category: EvidenceCategory;
  description: string;
  sealNumber: string; // Número de rótulo/precinto
  currentLocation: string;
  currentUnit: CustodyUnit;
  status: 'EN_CUSTODIA' | 'EN_LABORATORIO' | 'EN_FISCALIA' | 'PRESENTADO_JUICIO';
  createdAt: string;
  events: CustodyEvent[];
}

export interface NewEvidenceInput {
  caseNumber: string;
  crimeType: string;
  category: EvidenceCategory;
  description: string;
  sealNumber: string;
  officerName: string;
  officerBadge: string;
  unit: CustodyUnit;
  location: string;
  destination: string;
  observations: string;
}

export interface NewCustodyEventInput {
  evidenceId: string;
  actionType: CustodyActionType;
  officerName: string;
  officerBadge: string;
  unit: CustodyUnit;
  timestamp: string;
  location: string;
  destination: string;
  observations: string;
}
