"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { createBackup, restoreBackup, type RestoreMode } from "@/lib/backup";
import { parseBackupText } from "@/lib/backupFormat";
import { db } from "@/lib/db";

async function unarchiveMedication(id: string, updatedAt: number) {
  await db.medications.update(id, { archived: false, updatedAt });
}

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>("replace");
  const archivedMedications = useLiveQuery(
    () => db.medications.filter((medication) => medication.archived).toArray(),
    [],
  );

  async function handleExport() {
    setMessage("");
    setBusy(true);
    try {
      const backup = await createBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `家庭药箱完整备份-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage("完整备份已导出");
    } catch (error) {
      setMessage(error instanceof Error ? `导出失败:${error.message}` : "导出失败");
    } finally {
      setBusy(false);
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage("");
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = parseBackupText(text);
      const mode = parsed.kind === "legacy-medications" ? "merge" : restoreMode;
      const summary = `${parsed.data.medications.length} 种药品、${parsed.data.familyMembers.length} 位成员、${parsed.data.medicalVisits.length} 条看病记录、${parsed.data.doseLogs.length} 条服药记录`;
      const prompt =
        parsed.kind === "legacy-medications"
          ? `检测到旧版药品备份,将合并导入 ${summary},不会清除其他数据。继续吗?`
          : mode === "replace"
            ? `覆盖恢复会先清空当前全部数据,再恢复 ${summary}。此操作无法撤销,确定继续吗?`
            : `将把备份与当前数据合并,相同 ID 的记录会被备份覆盖。共 ${summary},确定继续吗?`;
      if (!confirm(prompt)) return;

      await restoreBackup(parsed.data, mode);
      setMessage(`恢复成功:${summary}${parsed.kind === "legacy-medications" ? "(旧版备份仅含药品)" : ""}`);
    } catch (err) {
      setMessage(err instanceof Error ? `导入失败:${err.message}` : "导入失败");
    } finally {
      setBusy(false);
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
            disabled={busy}
            className="rounded-xl bg-teal-600 py-2.5 font-medium text-white disabled:opacity-60"
          >
            导出完整备份(JSON)
          </button>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            恢复方式
            <select
              value={restoreMode}
              onChange={(event) => setRestoreMode(event.target.value as RestoreMode)}
              className="input"
              disabled={busy}
            >
              <option value="replace">覆盖当前全部数据</option>
              <option value="merge">与当前数据合并</option>
            </select>
          </label>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="rounded-xl border border-slate-200 py-2.5 font-medium text-slate-600 disabled:opacity-60"
          >
            {busy ? "处理中…" : "从备份文件恢复"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
        {message && <p className="mt-2 text-sm text-slate-500" aria-live="polite">{message}</p>}
      </section>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="font-medium text-slate-800">已归档药品 · {archivedMedications?.length ?? 0}</h2>
        <p className="mt-1 text-sm text-slate-400">已用完或丢弃的药品会保留在这里，可以随时恢复。</p>
        {archivedMedications && archivedMedications.length > 0 ? (
          <div className="mt-3 flex flex-col divide-y divide-slate-100">
            {archivedMedications
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .map((medication) => (
                <div key={medication.id} className="flex items-center gap-3 py-3">
                  <Link href={`/medication/${medication.id}`} className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{medication.name}</p>
                    <p className="truncate text-xs text-slate-400">{medication.location} · 有效期 {medication.expiryDate}</p>
                  </Link>
                  <button
                    onClick={() => unarchiveMedication(medication.id, Date.now())}
                    className="shrink-0 rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-medium text-teal-700"
                  >
                    恢复
                  </button>
                </div>
              ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-400">暂无归档药品</p>
        )}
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
