/**
 * AgriTrack PNG Type Definitions
 */

export type UserRole = "Admin" | "Manager" | "Staff";

export interface UserProfile {
  id: string; // Auth UID
  name: string;
  email: string;
  orgId: string;
  role: UserRole;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
}

export type FarmType = "Livestock" | "Agriculture" | "Mixed Farming" | "Fisheries";

export interface Farm {
  id: string;
  orgId: string;
  name: string;
  province: string;
  district: string;
  latitude: number;
  longitude: number;
  size: number; // Hectares
  owner: string;
  type: FarmType;
  createdAt: string;
}

export type AssetCategory = "Machinery" | "Vehicles" | "Equipment" | "Solar Systems" | "Water Tanks" | "Irrigation Systems" | "Feed Mixers";
export type AssetStatus = "Active" | "Maintenance" | "Lost" | "Retired";
export type AssetCondition = "Excellent" | "Good" | "Fair" | "Poor";

export interface Asset {
  id: string;
  orgId: string;
  name: string;
  category: AssetCategory;
  serialNumber: string;
  purchaseDate: string;
  purchaseCost: number;
  currentValue: number;
  assignedFarmId: string;
  assignedStaffId: string;
  status: AssetStatus;
  condition: AssetCondition;
  lastServiceDate: string;
  nextServiceDate: string;
  notes: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type LivestockCategory = "Cattle" | "Pigs" | "Goats" | "Sheep" | "Poultry";
export type LivestockHealthStatus = "Healthy" | "Sick" | "Under Treatment" | "Quarantined";

export interface VaccinationRecord {
  date: string;
  vaccineName: string;
  staffId: string;
  notes?: string;
}

export interface MedicalTreatment {
  date: string;
  description: string;
  medication: string;
  cost: number;
}

export interface BreedingRecord {
  date: string;
  partnerId: string;
  outcome: string;
}

export interface Livestock {
  id: string;
  orgId: string;
  rfidTag: string;
  qrTag: string;
  breed: string;
  category: LivestockCategory;
  sex: "Male" | "Female";
  birthDate: string;
  weight: number; // kg
  farmId: string;
  paddock: string;
  healthStatus: LivestockHealthStatus;
  vaccinationRecords: VaccinationRecord[];
  medicalTreatments: MedicalTreatment[];
  breedingHistory: BreedingRecord[];
  purchasePrice: number;
  salePrice?: number;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceStatus = "Scheduled" | "In Progress" | "Completed" | "Cancelled";

export interface MaintenanceTask {
  id: string;
  orgId: string;
  assetId: string;
  date: string;
  technician: string;
  description: string;
  cost: number;
  status: MaintenanceStatus;
  createdAt: string;
}

export interface Inspection {
  id: string;
  orgId: string;
  targetId: string;
  targetType: "farm" | "asset" | "livestock";
  targetName: string;
  submittedById: string;
  submittedByName: string;
  notes: string;
  latitude: number;
  longitude: number;
  photoUrl?: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  orgId: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  type: "maintenance" | "vaccination" | "health" | "registration" | "inspection" | "sync";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface SyncItem {
  id: string;
  collection: string;
  docId: string;
  type: "set" | "update" | "delete";
  data: any;
  timestamp: number;
}
