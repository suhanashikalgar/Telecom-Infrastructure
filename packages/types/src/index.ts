// TowerMind Domain & API Schema Types - Enterprise GIS Master v1.7

export type Region = 
  | 'All India' | 'Maharashtra' | 'Delhi-NCR' | 'Karnataka' | 'Tamil Nadu' | 'Gujarat' 
  | 'West Bengal' | 'Andhra Pradesh' | 'Telangana' | 'UP East' | 'UP West' | 'Rajasthan' 
  | 'Punjab' | 'Kerala' | 'Bihar' | 'Madhya Pradesh' | 'Assam' 
  | 'North East' | 'Odisha' | 'Jammu & Kashmir' | 'Himachal Pradesh' 
  | 'Haryana' | 'Kolkata' | 'Mumbai' | 'North' | 'South' | 'East' | 'West' | string;

export type TowerType = 'Ground Based (GBT)' | 'Rooftop (RTT)' | 'Monopole (MPT)' | 'Monopole' | 'Lattice' | 'Micro BTS' | 'Camouflaged Tree Tower' | 'rooftop' | 'lattice' | 'guyed' | 'monopole' | string;
export type FuelType = 'Diesel' | 'Solar-Hybrid' | 'Grid-Primary' | 'Battery-Bank' | 'Diesel-Backup' | 'Grid-Diesel-Hybrid' | string;
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type LandOwnership = 'Government (State/Central)' | 'Government / PSU' | 'Private Landlord' | 'Municipal / ULB' | 'Indian Railways' | 'Defence / DoD' | 'government' | 'leased' | 'owned' | 'rooftop' | string;
export type TowerOwner = 'Indus Towers' | 'ATC India' | 'Bharti Infratel' | 'Summit Digital (Reliance)' | 'BSNL Telecom' | 'GTL Infrastructure' | string;

export interface Tower {
  id: string;
  name: string;
  region: Region;
  state: string;
  district: string;
  city?: string;
  towerOwner: TowerOwner;
  anchorTenant: string;
  sharedTenants: string[];
  tenancyCount: number;
  latitude: number;
  longitude: number;
  elevationMeters?: number;
  heightMeters: number;
  towerType: TowerType;
  technology: string[]; // e.g. ['2G', '4G LTE', '5G NR', 'Microwave Backhaul']
  status: 'ACTIVE' | 'MAINTENANCE_REQUIRED' | 'CRITICAL_ALERT' | 'DECOMMISSIONED' | string;
  commissioningDate: string;
  lastMaintenanceDate: string;
  landOwnership: LandOwnership;
  leaseInfo?: string;
  landLeaseCostPerYearInr?: number;
  capacityGbps: number;
  currentTrafficGbps: number;
  powerSource: FuelType;
  dieselConsumptionLpd: number;
  monthlyOpexInr: number;
  nearbyTowerCount?: number;
  nearestTowerDistanceKm?: number;
  x?: number;
  y?: number;
}

export interface GridCell {
  id: string;
  region: Region;
  lat: number;
  lon: number;
  userCount: number;
  peakUsers: number;
  dataVolumeGb: number;
  revenuePerUserInr: number;
  distToNearestTowerKm: number;
  existingTowerDensity: number;
  demandScore: number;
  coverageGapScore: number;
  recommendedType: TowerType;
}

export interface TowerCandidate {
  id: string;
  region: Region;
  state?: string;
  district?: string;
  city?: string;
  area?: string;
  latitude: number;
  longitude: number;
  elevationMeters?: number;
  targetUserDensity?: number;
  projectedDataGb?: number;
  estimatedArpuInr?: number;
  coverageGapScore?: number;
  coverageImprovementPct?: number;
  estimatedCapexInr?: number;
  estimatedOpexMonthlyInr?: number;
  estimatedRoiYears?: number;
  recommendedType?: TowerType;
  anchorTenantTarget?: string;
  targetTenants?: number;
  potentialCoTenants?: string[];
  projectedRoiYears?: number;
  score?: number;
  shapFactors?: any[];
  nearestTowerDistanceKm?: number;
  landOwnership?: LandOwnership;
  landLeaseCostPerYearInr?: number;
  permitDurationDays?: number;
  dotClearanceStatus?: string;
}

export interface MaintenanceTelemetry {
  towerId: string;
  towerName: string;
  healthScore: number; // 0 - 100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  temperatureC: number;
  voltageV: number;
  vibrationHz: number;
  runningHours: number;
  batteryHealthPct: number;
  generatorFuelPct: number;
  anomalyScore: number; // Z-Score
  predictedFailureComponent?: string;
  predictedFailureTimeDays?: number;
  suggestedAction?: string;
  autoWorkOrderId?: string;
}

export interface MaintenanceAlert {
  id: string;
  towerId: string;
  towerName: string;
  region: string;
  severity: AlertSeverity;
  component: string;
  healthScore: number;
  rulDays: number;
  failureProbability?: number;
  remainingUsefulLifeDays?: number;
  anomalyScore?: number;
  recommendedAction?: string;
  workOrderId?: string;
  estimatedRepairCostInr?: number;
  workOrderGenerated: boolean;
  timestamp: string;
}

export interface EnergyForecastPoint {
  date: string;
  baselineDieselKw: number;
  solarHybridKw: number;
  savingsKw: number;
  dieselCostSavedInr: number;
  co2ReductionKg: number;
}

export interface SpectrumUtilization {
  band: string; // e.g. '700MHz', '900MHz', '1800MHz', '2300MHz', '3500MHz'
  utilizationPct: number;
  congestionLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  recommendedAction: string;
}

export interface SpectrumAllocation {
  id: string;
  region: string;
  band: string;
  frequencyBand?: string;
  currentTrafficGbps: number;
  maxCapacityGbps: number;
  utilizationPct: number;
  utilizedSpectrumMHz?: number;
  totalSpectrumMHz?: number;
  congestionProbability?: number;
  qosGainPct?: number;
  recommendation: string;
  recommendedAction?: string;
}

export interface AgentReasoningStep {
  step: number;
  agentName: string;
  action: string;
  observation: string;
  thought?: string;
  timestamp: string;
}

export interface RAGCitation {
  id: string;
  documentTitle?: string;
  documentName?: string;
  section: string;
  clause: string;
  textSnippet?: string;
  excerpt?: string;
  relevanceScore: number;
}

// User Roles & Multi-Role RBAC Profile Schemas
export type UserRole = 
  | 'NETWORK_PLANNER'
  | 'FIELD_OPERATIONS'
  | 'ENERGY_ESG_MANAGER'
  | 'EXECUTIVE_CXO'
  | 'REGULATORY_COMPLIANCE'
  | 'SPECTRUM_MANAGER';

export interface UserRoleProfile {
  id: UserRole;
  title: string;
  subtitle: string;
  department: string;
  badgeVariant: 'cyan' | 'rose' | 'amber' | 'indigo' | 'emerald' | 'slate';
  primaryModule: string;
  recommendedPath: string;
  description: string;
  permissions: string[];
  operationalKpis: {
    label: string;
    value: string;
    trend: 'up' | 'down' | 'neutral';
    trendValue: string;
    subtext: string;
  }[];
}
