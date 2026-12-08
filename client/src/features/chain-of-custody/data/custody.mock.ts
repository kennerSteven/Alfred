import {
  CustodyActionType,
  CustodyEvent,
  CustodyUnit,
  EvidenceCategory,
  EvidenceItem,
} from '../types/custody.types.ts';
import {
  buildEventCanonicalPayload,
  generateSyncSha256Hex,
} from '../utils/crypto.utils.ts';

export const UNIT_LABELS: Record<CustodyUnit, string> = {
  SIJIN: 'SIJIN — Policía Judicial',
  CTI: 'CTI — Fiscalía General',
  FISCALIA: 'Despacho Fiscal',
  MEDICINA_LEGAL: 'Instituto de Medicina Legal',
  PERITO_LAB: 'Laboratorio de Criminalística',
  ALMACEN_EVIDENCIAS: 'Almacén Transitorio de Evidencias',
};

export const ACTION_LABELS: Record<CustodyActionType, string> = {
  RECOLECCION: 'Recolección y Fijación en Escena',
  EMBALAJE_ROTULADO: 'Embalaje, Sellado y Rotulado (FPJ-7)',
  TRASLADO: 'Traslado con Registro de Custodia (FPJ-8)',
  ANALISIS_PERICIAL: 'Ingreso a Análisis Pericial Forense',
  CUSTODIA_ALMACEN: 'Ingreso a Almacén de Evidencias',
  ENTREGA_FISCALIA: 'Entrega a Despacho Fiscal / Audiencia',
};

export const CATEGORY_LABELS: Record<EvidenceCategory, string> = {
  DIGITAL_AUDIOVISUAL: 'Evidencia Digital / Audiovisual',
  BALISTICA_ARMAS: 'Balística y Armas',
  BIOLOGICA_FORENSE: 'Indicio Biológico Forense',
  DOCUMENTAL_FINANCIERA: 'Documental / Financiera',
  ESTUPEFACIENTES: 'Sustancias Estupefacientes',
  HUELLAS_TRAZAS: 'Huellas y Trazas Dactiloscópicas',
};

function buildChainedEvents(
  empCode: string,
  rawEvents: Array<Omit<CustodyEvent, 'previousHash' | 'sha256Hash'>>
): CustodyEvent[] {
  const result: CustodyEvent[] = [];
  let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';

  for (const raw of rawEvents) {
    const baseEvent: Omit<CustodyEvent, 'sha256Hash'> = {
      ...raw,
      previousHash: prevHash,
    };
    const payload = buildEventCanonicalPayload(empCode, baseEvent);
    const sha256Hash = generateSyncSha256Hex(payload);
    result.push({ ...baseEvent, sha256Hash });
    prevHash = sha256Hash;
  }

  return result;
}

export function buildInitialEvidenceItems(): EvidenceItem[] {
  const emp1Code = 'EMP-2026-04823-01';
  const emp2Code = 'EMP-2026-04823-02';
  const emp3Code = 'EMP-2026-04790-01';
  const emp4Code = 'EMP-2026-04611-01';

  return [
    {
      id: 'ev-001',
      empCode: emp1Code,
      caseNumber: '2026-04823',
      crimeType: 'Hurto Calificado',
      category: 'DIGITAL_AUDIOVISUAL',
      description: 'Grabador DVR Hikvision 8 canales con disco duro 2TB — Cámaras sucursal bancaria',
      sealNumber: 'PREC-8812-CO',
      currentLocation: 'Laboratorio de Informática Forense CTI — Bóveda B2',
      currentUnit: 'CTI',
      status: 'EN_LABORATORIO',
      createdAt: '2026-03-22T11:20:00Z',
      events: buildChainedEvents(emp1Code, [
        {
          id: 'ce-101',
          sequence: 1,
          actionType: 'RECOLECCION',
          officerName: 'Insp. Carlos Mendoza',
          officerBadge: 'IP-88412',
          unit: 'SIJIN',
          timestamp: '2026-03-22T11:20:00',
          location: 'Carrera 7 con Calle 72 — Banco Metropolitano',
          destination: 'Unidad Móvil Criminalística SIJIN',
          observations: 'DVR desconectado en presencia del gerente de sucursal; fijación fotográfica previa.',
        },
        {
          id: 'ce-102',
          sequence: 2,
          actionType: 'EMBALAJE_ROTULADO',
          officerName: 'Subint. Laura Gómez',
          officerBadge: 'IP-90214',
          unit: 'SIJIN',
          timestamp: '2026-03-22T13:05:00',
          location: 'Sede SIJIN — Sala de Recepción de EMP',
          destination: 'Almacén Transitorio de Evidencias',
          observations: 'Embalaje en bolsa antiestática sellada con rótulo FPJ-7 y precinto PREC-8812-CO.',
        },
        {
          id: 'ce-103',
          sequence: 3,
          actionType: 'ANALISIS_PERICIAL',
          officerName: 'Ing. Forense Andrés Pardo',
          officerBadge: 'CTI-4421',
          unit: 'CTI',
          timestamp: '2026-03-23T09:15:00',
          location: 'Almacén Transitorio de Evidencias',
          destination: 'Laboratorio de Informática Forense CTI — Bóveda B2',
          observations: 'Extracción bit a bit de secuencia entre 09:55 y 10:30 hrs; sello intacto al recibo.',
        },
      ]),
    },
    {
      id: 'ev-002',
      empCode: emp2Code,
      caseNumber: '2026-04823',
      crimeType: 'Hurto Calificado',
      category: 'BALISTICA_ARMAS',
      description: 'Tres (3) vainillas percutidas calibre 9mm marca Indumil recolectadas en vía pública',
      sealNumber: 'PREC-8819-CO',
      currentLocation: 'Laboratorio de Balística Forense DIJIN',
      currentUnit: 'PERITO_LAB',
      status: 'EN_LABORATORIO',
      createdAt: '2026-03-22T11:45:00Z',
      events: buildChainedEvents(emp2Code, [
        {
          id: 'ce-201',
          sequence: 1,
          actionType: 'RECOLECCION',
          officerName: 'Insp. Carlos Mendoza',
          officerBadge: 'IP-88412',
          unit: 'SIJIN',
          timestamp: '2026-03-22T11:45:00',
          location: 'Calzada exterior Banco Metropolitano — Punto cardinal Norte',
          destination: 'Laboratorio de Balística Forense DIJIN',
          observations: 'Embalaje individual en tubos plásticos acolchados para preservar microestrías.',
        },
        {
          id: 'ce-202',
          sequence: 2,
          actionType: 'ANALISIS_PERICIAL',
          officerName: 'Perito Balístico M. Rojas',
          officerBadge: 'LAB-1108',
          unit: 'PERITO_LAB',
          timestamp: '2026-03-23T14:40:00',
          location: 'Recepción Laboratorio Criminalística',
          destination: 'Laboratorio de Balística Forense DIJIN — Sistema IBIS',
          observations: 'Ingreso a cotejo microscópico y consulta en base de datos balística SUCOBA/IBIS.',
        },
      ]),
    },
    {
      id: 'ev-003',
      empCode: emp3Code,
      caseNumber: '2026-04790',
      crimeType: 'Extorsión',
      category: 'DIGITAL_AUDIOVISUAL',
      description: 'Teléfono móvil víctima con registros de llamadas y notas de voz extorsivas (Alias El Ruso)',
      sealNumber: 'PREC-7740-CO',
      currentLocation: 'Despacho Fiscalía Local / Seccional N° 3',
      currentUnit: 'FISCALIA',
      status: 'EN_FISCALIA',
      createdAt: '2026-03-20T17:10:00Z',
      events: buildChainedEvents(emp3Code, [
        {
          id: 'ce-301',
          sequence: 1,
          actionType: 'RECOLECCION',
          officerName: 'Insp. Carlos Mendoza',
          officerBadge: 'IP-88412',
          unit: 'SIJIN',
          timestamp: '2026-03-20T17:10:00',
          location: 'Sede GAULA / Distrito Central',
          destination: 'Laboratorio Forense Digital CTI',
          observations: 'Recepción voluntaria con acta de consentimiento; colocado en bolsa Faraday.',
        },
        {
          id: 'ce-302',
          sequence: 2,
          actionType: 'ENTREGA_FISCALIA',
          officerName: 'Dra. Elena Restrepo',
          officerBadge: 'DF-0492',
          unit: 'FISCALIA',
          timestamp: '2026-03-21T16:00:00',
          location: 'Laboratorio Forense Digital CTI',
          destination: 'Despacho Fiscalía Local / Seccional N° 3',
          observations: 'Copia forense certificada e informe adjunto recibidos para audiencia de garantías.',
        },
      ]),
    },
    {
      id: 'ev-004',
      empCode: emp4Code,
      caseNumber: '2026-04611',
      crimeType: 'Homicidio',
      category: 'BIOLOGICA_FORENSE',
      description: 'Hisopos con muestras hemáticas recolectadas en escena y prenda exterior de la víctima',
      sealNumber: 'PREC-6510-CO',
      currentLocation: 'Instituto Nacional de Medicina Legal — Genética Forense',
      currentUnit: 'MEDICINA_LEGAL',
      status: 'EN_LABORATORIO',
      createdAt: '2026-03-18T23:30:00Z',
      events: buildChainedEvents(emp4Code, [
        {
          id: 'ce-401',
          sequence: 1,
          actionType: 'RECOLECCION',
          officerName: 'Perito Escena J. Morales',
          officerBadge: 'CTI-3091',
          unit: 'CTI',
          timestamp: '2026-03-18T23:30:00',
          location: 'Sector Sur, Pasaje Los Aromos',
          destination: 'Instituto Nacional de Medicina Legal — Genética Forense',
          observations: 'Cadena de frío mantenida a 4°C; embalaje en bolsa de papel kraft rotulada.',
        },
        {
          id: 'ce-402',
          sequence: 2,
          actionType: 'ANALISIS_PERICIAL',
          officerName: 'Dra. Sofía Castellanos',
          officerBadge: 'INML-229',
          unit: 'MEDICINA_LEGAL',
          timestamp: '2026-03-19T08:00:00',
          location: 'Recepción Biología Forense INML',
          destination: 'Instituto Nacional de Medicina Legal — Genética Forense',
          observations: 'Muestras aptas para perfilamiento genético ADN; rótulo y sellos íntegros.',
        },
      ]),
    },
  ];
}
