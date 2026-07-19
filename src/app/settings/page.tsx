"use client";

import { useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Medication } from "@/lib/db";

export default function SettingsPage() {
  const allMedications = useLiveQuery(() => db.medications.toArray(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  function handleExport() {
    const data = allMedications ?? [];
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `家庭药箱备份-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("格式不正确");
      const rows = parsed as Medication[];
      const invalid = rows.some((r) => !r.id || !r.name || !r.expiryDate);
      if (invalid) throw new Error("备份文件里有记录缺少必要字段");
      await db.medications.bulkPut(rows);
      setMessage(`导入成功,共恢复 ${rows.length} 条记录`);
    } catch (err) {
      setMessage(err instanceof Error ? `导入失败:${err.message}` : "导入失败");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-xl font-semibold text-slate-900">设置</h1>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="font-medium text-slate-800">数据备份</h2>
        <p className="mt-1 text-sm text-slate-400">
          所有数据都只保存在这台设备的浏览器里,换手机或清空浏览器数据前请记得导出备份。
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <button
            onClick={handleExport}
            className="rounded-xl bg-teal-600 py-2.5 font-medium text-white"
          >
            导出备份(JSON)
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-slate-200 py-2.5 font-medium text-slate-600"
          >
            从备份文件导入
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
        {message && <p className="mt-2 text-sm text-slate-500">{message}</p>}
      </section>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="font-medium text-slate-800">关于</h2>
        <p className="mt-1 text-sm text-slate-400">
          家庭药箱 · 记录家里的药品、存放位置、用途和保质期,提醒你及时清理过期药品。
          数据完全保存在本机,不会上传到任何服务器。
        </p>
      </section>
    </div>
  );
}
