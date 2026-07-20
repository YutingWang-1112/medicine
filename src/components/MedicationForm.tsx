"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { CATEGORIES, db, LOCATIONS, NO_MEMBER, type Medication } from "@/lib/db";
import { compressImageFile } from "@/lib/image";

export interface MedicationFormValues {
  name: string;
  category: string;
  location: string;
  purpose: string;
  expiryDate: string;
  manufactureDate: string;
  quantity: string;
  dosage: string;
  notes: string;
  photo: string;
  memberId: string;
  reminderEnabled: boolean;
  reminderTimes: string[];
}

function toFormValues(m?: Medication, defaultMemberId?: string): MedicationFormValues {
  return {
    name: m?.name ?? "",
    category: m?.category ?? CATEGORIES[0],
    location: m?.location ?? LOCATIONS[0],
    purpose: m?.purpose ?? "",
    expiryDate: m?.expiryDate ?? "",
    manufactureDate: m?.manufactureDate ?? "",
    quantity: m?.quantity ?? "",
    dosage: m?.dosage ?? "",
    notes: m?.notes ?? "",
    photo: m?.photo ?? "",
    memberId: m?.memberId ?? defaultMemberId ?? NO_MEMBER,
    reminderEnabled: m?.reminderEnabled ?? false,
    reminderTimes: m?.reminderTimes ?? [],
  };
}

export default function MedicationForm({
  initial,
  defaultMemberId,
  submitLabel = "保存",
  onSubmit,
  onDelete,
}: {
  initial?: Medication;
  defaultMemberId?: string;
  submitLabel?: string;
  onSubmit: (values: MedicationFormValues) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}) {
  const members = useLiveQuery(() => db.familyMembers.toArray(), []);
  const [values, setValues] = useState<MedicationFormValues>(() => toFormValues(initial, defaultMemberId));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const availableMembers = (members ?? []).filter(
    (member) => !member.archived || member.id === values.memberId,
  );

  function set<K extends keyof MedicationFormValues>(key: K, val: MedicationFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      set("photo", dataUrl);
    } catch {
      setError("图片处理失败,请换一张试试");
    } finally {
      setPhotoBusy(false);
    }
  }

  function addReminderTime() {
    set("reminderTimes", [...values.reminderTimes, "08:00"]);
  }

  function updateReminderTime(index: number, time: string) {
    const next = [...values.reminderTimes];
    next[index] = time;
    set("reminderTimes", next);
  }

  function removeReminderTime(index: number) {
    set(
      "reminderTimes",
      values.reminderTimes.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.name.trim()) {
      setError("请填写药品名称");
      return;
    }
    if (!values.expiryDate) {
      setError("请填写有效期至");
      return;
    }
    if (values.reminderEnabled && values.reminderTimes.length === 0) {
      setError("开启了提醒,请至少添加一个提醒时间");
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
      <div className="flex items-center gap-4">
        <label className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
          {values.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.photo} alt="药品照片" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-slate-400">
              {photoBusy ? "处理中…" : "+ 拍照"}
            </span>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
        </label>
        {values.photo && (
          <button
            type="button"
            onClick={() => set("photo", "")}
            className="text-sm text-slate-400 underline"
          >
            移除照片
          </button>
        )}
      </div>

      <Field label="药品名称" required>
        <input
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="例如:布洛芬缓释胶囊"
          className="input"
        />
      </Field>

      <Field label="谁在用">
        <select
          value={values.memberId}
          onChange={(e) => set("memberId", e.target.value)}
          className="input"
        >
          <option value={NO_MEMBER}>全家共用</option>
          {availableMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}({m.relation})
            </option>
          ))}
        </select>
      </Field>

      <Field label="分类">
        <input
          list="category-options"
          value={values.category}
          onChange={(e) => set("category", e.target.value)}
          className="input"
        />
        <datalist id="category-options">
          {CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>

      <Field label="存放位置">
        <input
          list="location-options"
          value={values.location}
          onChange={(e) => set("location", e.target.value)}
          className="input"
        />
        <datalist id="location-options">
          {LOCATIONS.map((l) => (
            <option key={l} value={l} />
          ))}
        </datalist>
      </Field>

      <Field label="用途 / 适应症">
        <input
          value={values.purpose}
          onChange={(e) => set("purpose", e.target.value)}
          placeholder="例如:退烧、止痛"
          className="input"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="有效期至" required>
          <input
            type="date"
            value={values.expiryDate}
            onChange={(e) => set("expiryDate", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="生产日期">
          <input
            type="date"
            value={values.manufactureDate}
            onChange={(e) => set("manufactureDate", e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="规格 / 数量">
          <input
            value={values.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            placeholder="例如:1盒(20片)"
            className="input"
          />
        </Field>
        <Field label="用法用量">
          <input
            value={values.dosage}
            onChange={(e) => set("dosage", e.target.value)}
            placeholder="例如:每日3次每次1片"
            className="input"
          />
        </Field>
      </div>

      <Field label="备注">
        <textarea
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          className="input resize-none"
        />
      </Field>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <label className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">每日服药提醒</span>
          <input
            type="checkbox"
            checked={values.reminderEnabled}
            onChange={(e) => set("reminderEnabled", e.target.checked)}
            className="h-5 w-5 accent-teal-600"
          />
        </label>
        {values.reminderEnabled && (
          <div className="mt-3 flex flex-col gap-2">
            {values.reminderTimes.map((time, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="time"
                  value={time}
                  onChange={(e) => updateReminderTime(index, e.target.value)}
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeReminderTime(index)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-500"
                >
                  删除
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addReminderTime}
              className="rounded-lg border border-dashed border-teal-300 py-2 text-sm text-teal-600"
            >
              + 添加提醒时间
            </button>
            <p className="text-xs text-slate-400">
              提醒会显示在&ldquo;待办&rdquo;页的今日服药清单里,需要打开 App 查看。
            </p>
          </div>
        )}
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
