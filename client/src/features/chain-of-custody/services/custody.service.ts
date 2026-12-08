import {
  CustodyEvent,
  EvidenceItem,
  NewCustodyEventInput,
  NewEvidenceInput,
} from '../types/custody.types.ts';
import { buildInitialEvidenceItems } from '../data/custody.mock.ts';
import {
  buildEventCanonicalPayload,
  generateSha256Hex,
} from '../utils/crypto.utils.ts';

const STORAGE_KEY = 'alfred_sic_chain_of_custody_v2';

function loadEvidenceItems(): EvidenceItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EvidenceItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  const initial = buildInitialEvidenceItems();
  saveEvidenceItems(initial);
  return initial;
}

function saveEvidenceItems(items: EvidenceItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function deriveStatusFromUnit(
  unit: CustodyEvent['unit'],
  actionType: CustodyEvent['actionType']
): EvidenceItem['status'] {
  if (actionType === 'ENTREGA_FISCALIA' || unit === 'FISCALIA') return 'EN_FISCALIA';
  if (actionType === 'ANALISIS_PERICIAL' || unit === 'PERITO_LAB' || unit === 'MEDICINA_LEGAL') {
    return 'EN_LABORATORIO';
  }
  return 'EN_CUSTODIA';
}

export const custodyService = {
  getAll(): EvidenceItem[] {
    return loadEvidenceItems();
  },

  async registerEvidence(input: NewEvidenceInput): Promise<EvidenceItem> {
    const items = loadEvidenceItems();
    const caseCount = items.filter((i) => i.caseNumber === input.caseNumber).length + 1;
    const empCode = `EMP-${input.caseNumber}-${String(caseCount).padStart(2, '0')}`;
    const nowIso = new Date().toISOString().slice(0, 19);

    const firstEventBase: Omit<CustodyEvent, 'sha256Hash'> = {
      id: `ce-${Date.now()}`,
      sequence: 1,
      actionType: 'RECOLECCION',
      officerName: input.officerName,
      officerBadge: input.officerBadge,
      unit: input.unit,
      timestamp: nowIso,
      location: input.location,
      destination: input.destination,
      observations: input.observations || 'Recolección inicial y rotulado bajo formato FPJ-7.',
      previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
    };

    const payload = buildEventCanonicalPayload(empCode, firstEventBase);
    const sha256Hash = await generateSha256Hex(payload);

    const newItem: EvidenceItem = {
      id: `ev-${Date.now()}`,
      empCode,
      caseNumber: input.caseNumber,
      crimeType: input.crimeType,
      category: input.category,
      description: input.description,
      sealNumber: input.sealNumber || `PREC-${Math.floor(1000 + Math.random() * 9000)}-CO`,
      currentLocation: input.destination,
      currentUnit: input.unit,
      status: deriveStatusFromUnit(input.unit, 'RECOLECCION'),
      createdAt: new Date().toISOString(),
      events: [{ ...firstEventBase, sha256Hash }],
    };

    const updated = [newItem, ...items];
    saveEvidenceItems(updated);
    return newItem;
  },

  async appendCustodyEvent(input: NewCustodyEventInput): Promise<EvidenceItem | null> {
    const items = loadEvidenceItems();
    let updatedTarget: EvidenceItem | null = null;

    const nextItems = await Promise.all(
      items.map(async (item) => {
        if (item.id !== input.evidenceId) return item;

        const ordered = [...item.events].sort((a, b) => a.sequence - b.sequence);
        const lastEvent = ordered[ordered.length - 1];
        const nextSequence = (lastEvent?.sequence || 0) + 1;
        const previousHash =
          lastEvent?.sha256Hash ||
          '0000000000000000000000000000000000000000000000000000000000000000';

        const nextEventBase: Omit<CustodyEvent, 'sha256Hash'> = {
          id: `ce-${Date.now()}`,
          sequence: nextSequence,
          actionType: input.actionType,
          officerName: input.officerName,
          officerBadge: input.officerBadge,
          unit: input.unit,
          timestamp: input.timestamp,
          location: input.location,
          destination: input.destination,
          observations: input.observations,
          previousHash,
        };

        const payload = buildEventCanonicalPayload(item.empCode, nextEventBase);
        const sha256Hash = await generateSha256Hex(payload);

        const nextEvent: CustodyEvent = { ...nextEventBase, sha256Hash };
        updatedTarget = {
          ...item,
          currentLocation: input.destination,
          currentUnit: input.unit,
          status: deriveStatusFromUnit(input.unit, input.actionType),
          events: [...ordered, nextEvent],
        };
        return updatedTarget;
      })
    );

    saveEvidenceItems(nextItems);
    return updatedTarget;
  },
};

export default custodyService;
