import { db, newId, NO_MEMBER, type FamilyMember, type MedicalVisit, type Medication } from "@/lib/db";
import { localDateString } from "@/lib/date";

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDateString(d);
}

export async function seedSampleData(): Promise<void> {
  const now = Date.now();

  const me: FamilyMember = {
    id: newId(),
    name: "我",
    relation: "本人",
    archived: false,
    allergies: "青霉素过敏",
    chronicConditions: "",
    createdAt: now,
    updatedAt: now,
  };
  const kid: FamilyMember = {
    id: newId(),
    name: "宝宝",
    relation: "孩子",
    archived: false,
    birthDate: daysFromNow(-900),
    allergies: "",
    chronicConditions: "",
    createdAt: now,
    updatedAt: now,
  };
  await db.familyMembers.bulkAdd([me, kid]);

  const medications: Medication[] = [
    {
      id: newId(),
      name: "布洛芬缓释胶囊",
      category: "退烧药",
      location: "客厅药箱",
      purpose: "发烧、头痛、肌肉酸痛",
      expiryDate: daysFromNow(400),
      quantity: "1盒(20粒)",
      dosage: "每次1粒,间隔4-6小时,每日不超过4次",
      notes: "",
      memberId: NO_MEMBER,
      reminderEnabled: false,
      reminderTimes: [],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: newId(),
      name: "创可贴",
      category: "外用药/药膏",
      location: "卫生间",
      purpose: "小伤口止血包扎",
      expiryDate: daysFromNow(-10),
      quantity: "1盒(40片)",
      dosage: "清洁伤口后贴敷",
      notes: "",
      memberId: NO_MEMBER,
      reminderEnabled: false,
      reminderTimes: [],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: newId(),
      name: "蒙脱石散",
      category: "肠胃药",
      location: "厨房",
      purpose: "腹泻、肠胃不适",
      expiryDate: daysFromNow(15),
      quantity: "1盒(10袋)",
      dosage: "每次1袋,每日3次,温水冲服",
      notes: "",
      memberId: NO_MEMBER,
      reminderEnabled: false,
      reminderTimes: [],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: newId(),
      name: "维生素C咀嚼片",
      category: "维生素/保健品",
      location: "卧室柜子",
      purpose: "补充维生素,增强免疫力",
      expiryDate: daysFromNow(200),
      quantity: "1瓶(100片)",
      dosage: "每日1-2片",
      notes: "",
      memberId: kid.id,
      reminderEnabled: true,
      reminderTimes: ["08:00"],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: newId(),
      name: "苯海拉明乳膏",
      category: "外用药/药膏",
      location: "冰箱",
      purpose: "蚊虫叮咬、皮肤瘙痒",
      expiryDate: daysFromNow(5),
      quantity: "1支",
      dosage: "涂抹患处,每日2-3次",
      notes: "开封后建议尽快用完",
      memberId: NO_MEMBER,
      reminderEnabled: false,
      reminderTimes: [],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: newId(),
      name: "阿莫西林胶囊",
      category: "消炎药/抗生素",
      location: "客厅药箱",
      purpose: "细菌感染,遵医嘱使用",
      expiryDate: daysFromNow(60),
      quantity: "1盒(24粒)",
      dosage: "每日3次,每次1粒,饭后服用",
      notes: "处方药,请勿自行长期服用",
      memberId: me.id,
      reminderEnabled: true,
      reminderTimes: ["08:00", "13:00", "19:00"],
      archived: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
  await db.medications.bulkAdd(medications);

  const visit: MedicalVisit = {
    id: newId(),
    memberId: kid.id,
    visitDate: daysFromNow(-5),
    hospital: "市儿童医院",
    department: "儿科",
    doctorName: "王医生",
    diagnosis: "急性肠胃炎",
    treatment: "开具蒙脱石散,注意补水,清淡饮食",
    cost: "180",
    followUpDate: daysFromNow(9),
    followUpNotes: "复查血常规,确认炎症是否消退",
    notes: "",
    photos: [],
    createdAt: now,
    updatedAt: now,
  };
  await db.medicalVisits.add(visit);
}
