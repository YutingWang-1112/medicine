import type { DoseLog, FamilyMember, MedicalVisit, Medication } from "./db";

export const BACKUP_FORMAT = "family-medicine-box";
export const BACKUP_VERSION = 1;

export interface BackupData {
  medications: Medication[];
  familyMembers: FamilyMember[];
  medicalVisits: MedicalVisit[];
  doseLogs: DoseLog[];
}

export interface MedicineBoxBackup {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  data: BackupData;
}

export interface ParsedBackup {
  data: BackupData;
  kind: "full" | "legacy-medications";
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isMedication(value: unknown): value is Medication {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    typeof value.location === "string" &&
    typeof value.purpose === "string" &&
    typeof value.expiryDate === "string" &&
    typeof value.archived === "boolean" &&
    typeof value.memberId === "string" &&
    typeof value.reminderEnabled === "boolean" &&
    isStringArray(value.reminderTimes) &&
    typeof value.createdAt === "number" &&
    typeof value.updatedAt === "number"
  );
}

function isFamilyMember(value: unknown): value is FamilyMember {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.relation === "string" &&
    (value.archived === undefined || typeof value.archived === "boolean") &&
    typeof value.createdAt === "number" &&
    typeof value.updatedAt === "number"
  );
}

function isMedicalVisit(value: unknown): value is MedicalVisit {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.memberId === "string" &&
    typeof value.visitDate === "string" &&
    typeof value.hospital === "string" &&
    typeof value.diagnosis === "string" &&
    isStringArray(value.photos) &&
    typeof value.createdAt === "number" &&
    typeof value.updatedAt === "number"
  );
}

function isDoseLog(value: unknown): value is DoseLog {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.medicationId === "string" &&
    typeof value.date === "string" &&
    typeof value.time === "string" &&
    (value.status === "taken" || value.status === "skipped") &&
    typeof value.loggedAt === "number"
  );
}

function parseArray<T>(value: unknown, label: string, predicate: (item: unknown) => item is T): T[] {
  if (!Array.isArray(value) || !value.every(predicate)) {
    throw new Error(`${label}数据格式不正确`);
  }
  return value;
}

export function parseBackupValue(value: unknown): ParsedBackup {
  if (Array.isArray(value)) {
    return {
      kind: "legacy-medications",
      data: {
        medications: parseArray(value, "药品", isMedication),
        familyMembers: [],
        medicalVisits: [],
        doseLogs: [],
      },
    };
  }

  if (!isRecord(value) || value.format !== BACKUP_FORMAT) {
    throw new Error("不是家庭药箱备份文件");
  }
  if (value.version !== BACKUP_VERSION) {
    throw new Error(`不支持的备份版本:${String(value.version)}`);
  }
  if (!isRecord(value.data)) throw new Error("备份内容缺失");

  return {
    kind: "full",
    data: {
      medications: parseArray(value.data.medications, "药品", isMedication),
      familyMembers: parseArray(value.data.familyMembers, "家庭成员", isFamilyMember),
      medicalVisits: parseArray(value.data.medicalVisits, "看病记录", isMedicalVisit),
      doseLogs: parseArray(value.data.doseLogs, "服药记录", isDoseLog),
    },
  };
}

export function parseBackupText(text: string): ParsedBackup {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("文件不是有效的 JSON");
  }
  return parseBackupValue(value);
}
