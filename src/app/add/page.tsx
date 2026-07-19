import Link from "next/link";

const OPTIONS = [
  {
    href: "/add/medication",
    icon: "💊",
    title: "添加药品",
    desc: "记录名称、位置、有效期、提醒",
  },
  {
    href: "/add/visit",
    icon: "🏥",
    title: "添加看病记录",
    desc: "医院、诊断、用药、复查提醒",
  },
  {
    href: "/add/member",
    icon: "🧑",
    title: "添加家庭成员",
    desc: "过敏史、慢性病等基础信息",
  },
];

export default function AddChooserPage() {
  return (
    <div className="px-4 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">添加</h1>
      <div className="flex flex-col gap-3">
        {OPTIONS.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:scale-[0.99] transition-transform"
          >
            <span className="text-3xl">{o.icon}</span>
            <div>
              <p className="font-medium text-slate-900">{o.title}</p>
              <p className="text-sm text-slate-400">{o.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
