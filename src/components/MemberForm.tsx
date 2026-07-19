"use client";

import { useState } from "react";
import { RELATIONS, type FamilyMember } from "@/lib/db";
import { compressImageFile } from "@/lib/image";

export interface MemberFormValues {
  name: string;
  relation: string;
  birthDate: string;
  avatar: string;
  allergies: string;
  chronicConditions: string;
  notes: string;
}

function toFormValues(m?: FamilyMember): MemberFormValues {
  return {
    name: m?.name ?? "",
    relation: m?.relation ?? RELATIONS[0],
    birthDate: m?.birthDate ?? "",
    avatar: m?.avatar ?? "",
    allergies: m?.allergies ?? "",
    chronicConditions: m?.chronicConditions ?? "",
    notes: m?.notes ?? "",
  };
}

export default function MemberForm({
  initial,
  submitLabel = "保存",
  onSubmit,
  onDelete,
}: {
  initial?: FamilyMember;
  submitLabel?: string;
  onSubmit: (values: MemberFormValues) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}) {
  const [values, setValues] = useState<MemberFormValues>(toFormValues(initial));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  function set<K extends keyof MemberFormValues>(key: K, val: MemberFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      set("avatar", dataUrl);
    } catch {
      setError("图片处理失败,请换一张试试");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.name.trim()) {
      setError("请填写称呼");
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
        <label className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-slate-300 bg-slate-50">
          {values.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.avatar} alt={values.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-slate-400">{photoBusy ? "处理中…" : "+ 头像"}</span>
          )}
          <input type="file" accept="image/*" capture="user" className="hidden" onChange={handleAvatar} />
        </label>
        {values.avatar && (
          <button type="button" onClick={() => set("avatar", "")} className="text-sm text-slate-400 underline">
            移除头像
          </button>
        )}
      </div>

      <Field label="称呼" required>
        <input
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="例如:我、老公、宝宝"
          className="input"
        />
      </Field>

      <Field label="关系">
        <select value={values.relation} onChange={(e) => set("relation", e.target.value)} className="input">
          {RELATIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </Field>

      <Field label="出生日期">
        <input
          type="date"
          value={values.birthDate}
          onChange={(e) => set("birthDate", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="过敏史">
        <input
          value={values.allergies}
          onChange={(e) => set("allergies", e.target.value)}
          placeholder="例如:青霉素过敏"
          className="input"
        />
      </Field>

      <Field label="慢性病 / 长期病史">
        <input
          value={values.chronicConditions}
          onChange={(e) => set("chronicConditions", e.target.value)}
          placeholder="例如:高血压、糖尿病"
          className="input"
        />
      </Field>

      <Field label="备注">
        <textarea
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          className="input resize-none"
        />
      </Field>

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
