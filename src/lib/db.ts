import Dexie, { type Table } from "dexie";

export const NO_MEMBER = "shared";

export interface Medication {
  id: string;
  name: string;
  category: string;
  location: string;
  purpose: string;
  expiryDate: string; // YYYY-MM-DD
  manufactureDate?: string;
  quantity?: string;
  dosage?: string;
  notes?: string;
  photo?: string; // compressed data URL
  archived: boolean;
  memberId: string; // family member id, or NO_MEMBER for shared/household items
  reminderEnabled: boolean;
  reminderTimes: string[]; // "HH:mm", 24h
  createdAt: number;
  updatedAt: number;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string; // 本人/配偶/孩子/父亲/母亲/其他
  birthDate?: string;
  avatar?: string; // compressed data URL
  allergies?: string;
  chronicConditions?: string;
  notes?: string;
  archived?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface MedicalVisit {
  id: string;
  memberId: string;
  visitDate: string; // YYYY-MM-DD
  hospital: string;
  department?: string;
  doctorName?: string;
  diagnosis: string;
  treatment?: string;
  cost?: string;
  followUpDate?: string; // YYYY-MM-DD
  followUpNotes?: string;
  notes?: string;
  photos: string[]; // compressed data URLs
  createdAt: number;
  updatedAt: number;
}

export type DoseStatus = "taken" | "skipped";

export interface DoseLog {
  id: string;
  medicationId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm, matches one of medication.reminderTimes
  status: DoseStatus;
  loggedAt: number;
}

export const CATEGORIES = [
  "感冒药",
  "退烧药",
  "消炎药/抗生素",
  "止痛药",
  "肠胃药",
  "外用药/药膏",
  "眼药/滴剂",
  "维生素/保健品",
  "慢性病药",
  "中药",
  "急救用品",
  "其他",
] as const;

export const LOCATIONS = [
  "客厅药箱",
  "卧室柜子",
  "厨房",
  "冰箱",
  "卫生间",
  "车载药箱",
  "其他",
] as const;

export const RELATIONS = ["本人", "配偶", "孩子", "父亲", "母亲", "其他"] as const;

class MedicineBoxDB extends Dexie {
  medications!: Table<Medication, string>;
  familyMembers!: Table<FamilyMember, string>;
  medicalVisits!: Table<MedicalVisit, string>;
  doseLogs!: Table<DoseLog, string>;

  constructor() {
    super("medicine-box-db");
    this.version(1).stores({
      medications: "id, name, category, location, expiryDate",
    });
    this.version(2).stores({
      familyMembers: "id, name",
      medicalVisits: "id, memberId, visitDate, followUpDate",
      doseLogs: "id, medicationId, date",
    });
  }
}

export const db = new MedicineBoxDB();

export function newId(): string {
  return crypto.randomUUID();
}
