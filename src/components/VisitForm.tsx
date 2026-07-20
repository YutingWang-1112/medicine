"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type MedicalVisit } from "@/lib/db";
import { compressImageFile } from "@/lib/image";
import { localDateString } from "@/lib/date";

export interface VisitFormValues {
  memberId: string;
  visitDate: string;
  hospital: string;
  department: string;
  doctorName: string;
  diagnosis: string;
  treatment: string;
  cost: string;
  followUpDate: string;
  followUpNotes: string;
  notes: string;
  photos: string[];
}

function toFormValues(v?: MedicalVisit, defaultMemberId?: string): VisitFormValues {
  return {
    memberId: v?.memberId ?? defaultMemberId ?? "",
    visitDate: v?.visitDate ?? localDateString(),
    hospital: v?.hospital ?? "",
    department: v?.department ?? "",
    doctorName: v?.doctorName ?? "",
    diagnosis: v?.diagnosis ?? "",
    treatment: v?.treatment ?? "",
    cost: v?.cost ?? "",
    followUpDate: v?.followUpDate ?? "",
    followUpNotes: v?.followUpNotes ?? "",
    notes: v?.notes ?? "",
    photos: v?.photos ?? [],
  };
}

export default function VisitForm({
  initial,
  defaultMemberId,
  submitLabel = "保存",
  onSubmit,
  onDelete,
}: {
  initial?: MedicalVisit;
  defaultMemberId?: string;
  submitLabel?: string;
  onSubmit: (values: VisitFormValues) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}) {
  const members = useLiveQuery(() => db.familyMembers.toArray(), []);
  const [values, setValues] = useState<VisitFormValues>(() => toFormValues(initial, defaultMemberId));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const availableMembers = (members ?? []).filter(
    (member) => !member.archived || member.id === values.memberId,
  );

  function set<K extends keyof VisitFormValues>(key: K, val: VisitFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function handlePhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setPhotoBusy(true);
    try {
      const compressed = await Promise.all(files.map(compressImageFile));
      set("photos", [...values.photos, ...compressed]);
    } catch {
      setError("图片处理失败,请换一张试试");
    } finally {
      setPhotoBusy(false);
      e.target.value = "";
    }
  }

  function removePhoto(index: number) {
    set(
      "photos",
      values.photos.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.memberId) {
      setError("请选择就诊的家庭成员");
      return;
    }
    if (!values.hospital.trim()) {
      setError("请填写医院/诊所名称");
      return;
    }
    if (!values.visitDate) {
      setError("请填写就诊日期");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSubmit(values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-6">
      <Field label="就诊人" required>
        <select value={values.memberId} onChange={(e) => set("memberId", e.target.value)} className="input">
          <option value="" disabled>
            选择家庭成员
          </option>
          {availableMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}({m.relation})
            </option>
          ))}
        </select>
        {availableMembers.length === 0 && (
          <p className="text-xs text-amber-600">还没有家庭成员,请先去&ldquo;成员&rdquo;页添加一位</p>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="就诊日期" required>
          <input
            type="date"
            value={values.visitDate}
            onChange={(e) => set("visitDate", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="科室">
          <input
            value={values.department}
            onChange={(e) => set("department", e.target.value)}
            placeholder="例如:儿科"
            className="input"
          />
        </Field>
      </div>

      <Field label="医院 / 诊所" required>
        <input
          value={values.hospital}
          onChange={(e) => set("hospital", e.target.value)}
          placeholder="例如:市人民医院"
          className="input"
        />
      </Field>

      <Field label="医生">
        <input
          value={values.doctorName}
          onChange={(e) => set("doctorName", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="诊断 / 病情">
        <textarea
          value={values.diagnosis}
          onChange={(e) => set("diagnosis", e.target.value)}
          rows={2}
          className="input resize-none"
        />
      </Field>

      <Field label="处理 / 用药情况">
        <textarea
          value={values.treatment}
          onChange={(e) => set("treatment", e.target.value)}
          rows={2}
          className="input resize-none"
        />
      </Field>

      <Field label="花费(元)">
        <input
          inputMode="decimal"
          value={values.cost}
          onChange={(e) => set("cost", e.target.value)}
          placeholder="例如:180"
          className="input"
        />
      </Field>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-sm font-medium text-slate-600">复查提醒</p>
        <div className="mt-2 grid grid-cols-1 gap-3">
          <Field label="复查日期">
            <input
              type="date"
              value={values.followUpDate}
              onChange={(e) => set("followUpDate", e.target.value)}
              className="input"
            />
          </Field>
          <Field label="复查注意事项">
            <textarea
              value={values.followUpNotes}
              onChange={(e) => set("followUpNotes", e.target.value)}
              rows={2}
              placeholder="例如:复查血常规,注意饮食清淡"
              className="input resize-none"
            />
          </Field>
        </div>
      </div>

      <Field label="备注">
        <textarea
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          className="input resize-none"
        />
      </Field>

      <div>
        <p className="mb-1 text-sm font-medium text-slate-600">病历 / 报告照片</p>
        <div className="flex flex-wrap gap-2">
          {values.photos.map((p, i) => (
            <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt={`照片 ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
          <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
            {photoBusy ? "处理中…" : "+ 添加"}
            <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotos} />
          </label>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="mt-2 flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-xl bg-teal-600 py-3 font-medium text-white shadow-sm disabled:opacity-60"
        >
          {saving ? "保存中…" : submitLabel}
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete()}
            className="rounded-xl border border-red-200 px-4 py-3 font-medium text-red-600"
          >
            删除
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-slate-600">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
    </label>
  );
}
