export type CrimeCategory =
  | 'Hurto Calificado'
  | 'Homicidio'
  | 'Extorsión'
  | 'Tráfico, Fabricación o Porte de Estupefacientes'
  | 'Fraude Digital';

export interface CityZone {
  id: string;
  name: string;
  code: string;
  // Normalized SVG polygon points in 0..800 x 0..500 coordinate space
  polygon: string;
  centerX: number;
  centerY: number;
  lat: number;
  lng: number;
}

export interface GeoIncident {
  id: string;
  caseNumber: string;
  crimeType: CrimeCategory;
  zoneId: string;
  zoneName: string;
  address: string;
  date: string; // YYYY-MM-DD
  time: string;
  lat: number;
  lng: number;
  // Position on interactive SVG map canvas
  mapX: number;
  mapY: number;
  severity: number; // 1 to 10
  suspectName?: string;
  modusOperandi: string;
}

export type LinkNodeType = 'CASO' | 'SOSPECHOSO' | 'ZONA' | 'MODUS_OPERANDI';

export interface LinkNode {
  id: string;
  type: LinkNodeType;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  caseNumber?: string;
  riskScore?: number;
  zoneId?: string;
  crimeType?: CrimeCategory;
}

export interface LinkEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  strength: number; // 0..1
}

export interface AnalyticsFilters {
  crimeType: CrimeCategory | 'TODOS';
  zoneId: string;
  dateFrom: string;
  dateTo: string;
}

export interface ZoneRiskSummary {
  zoneId: string;
  zoneName: string;
  zoneCode: string;
  incidentCount: number;
  avgSeverity: number;
  riskScore: number; // 0..100
  dominantCrime: string;
  predictedTrend: 'ALZA' | 'ESTABLE' | 'BAJA';
}
