import {
  AnalyticsFilters,
  CityZone,
  GeoIncident,
  ZoneRiskSummary,
} from '../types/analytics.types.ts';

export function filterGeoIncidents(
  incidents: GeoIncident[],
  filters: AnalyticsFilters
): GeoIncident[] {
  return incidents.filter((item) => {
    if (filters.crimeType !== 'TODOS' && item.crimeType !== filters.crimeType) return false;
    if (filters.zoneId !== 'TODAS' && item.zoneId !== filters.zoneId) return false;
    if (filters.dateFrom && item.date < filters.dateFrom) return false;
    if (filters.dateTo && item.date > filters.dateTo) return false;
    return true;
  });
}

export function buildZoneRiskSummaries(
  zones: CityZone[],
  incidents: GeoIncident[]
): ZoneRiskSummary[] {
  return zones
    .map((zone) => {
      const zoneIncidents = incidents.filter((i) => i.zoneId === zone.id);
      const count = zoneIncidents.length;
      const avgSeverity =
        count > 0
          ? Number(
              (zoneIncidents.reduce((sum, i) => sum + i.severity, 0) / count).toFixed(1)
            )
          : 0;

      // Predictive risk score (0..100) weighted by density + severity
      const riskScore =
        count === 0 ? 12 : Math.min(98, Math.round(count * 18 + avgSeverity * 4.8));

      const crimeCounts = new Map<string, number>();
      for (const inc of zoneIncidents) {
        crimeCounts.set(inc.crimeType, (crimeCounts.get(inc.crimeType) || 0) + 1);
      }

      let dominantCrime = 'Sin registros activos';
      let maxCrimeCount = 0;
      crimeCounts.forEach((c, name) => {
        if (c > maxCrimeCount) {
          maxCrimeCount = c;
          dominantCrime = name;
        }
      });

      const predictedTrend: ZoneRiskSummary['predictedTrend'] =
        riskScore >= 75 ? 'ALZA' : riskScore >= 45 ? 'ESTABLE' : 'BAJA';

      return {
        zoneId: zone.id,
        zoneName: zone.name,
        zoneCode: zone.code,
        incidentCount: count,
        avgSeverity,
        riskScore,
        dominantCrime,
        predictedTrend,
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore);
}

export function getRiskHeatColor(riskScore: number): {
  fill: string;
  stroke: string;
  badgeVariant: 'red' | 'orange' | 'green' | 'lightBlue';
  label: string;
} {
  if (riskScore >= 75) {
    return {
      fill: 'rgba(225, 29, 72, 0.22)',
      stroke: '#E11D48',
      badgeVariant: 'red',
      label: 'Riesgo Alto',
    };
  }
  if (riskScore >= 45) {
    return {
      fill: 'rgba(245, 158, 11, 0.20)',
      stroke: '#F59E0B',
      badgeVariant: 'orange',
      label: 'Riesgo Medio',
    };
  }
  if (riskScore >= 20) {
    return {
      fill: 'rgba(80, 135, 247, 0.16)',
      stroke: '#5087F7',
      badgeVariant: 'lightBlue',
      label: 'Riesgo Moderado',
    };
  }
  return {
    fill: 'rgba(16, 185, 129, 0.12)',
    stroke: '#10B981',
    badgeVariant: 'green',
    label: 'Riesgo Bajo',
  };
}
