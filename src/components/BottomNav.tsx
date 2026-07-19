"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS = {
  home: (active: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
      <path
        d="M4 11.5 12 4l8 7.5M6 9.5V20h12V9.5"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  clock: (active: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
      />
      <path
        d="M12 8v4l2.5 2.5"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ),
  plus: () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
      <path
        d="M12 5v14M5 12h14"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  users: (active: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
      <circle cx="9" cy="8" r="3" stroke={active ? "#0d9488" : "#94a3b8"} strokeWidth="2" />
      <path
        d="M3.5 19c.7-2.8 3-4.5 5.5-4.5s4.8 1.7 5.5 4.5"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 5.2c1.4.4 2.5 1.6 2.5 3.1s-1.1 2.7-2.5 3.1M17.5 14.7c2 .5 3.5 2 4 4"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ),
  settings: (active: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="2"
      />
      <path
        d="M19 12a7 7 0 0 0-.1-1.2l1.9-1.5-2-3.4-2.2.9a7 7 0 0 0-2-1.2L14.3 3H9.7l-.3 2.4a7 7 0 0 0-2 1.2l-2.2-.9-2 3.4L5 11a7 7 0 0 0 0 2.4l-1.9 1.5 2 3.4 2.2-.9a7 7 0 0 0 2 1.2l.3 2.4h4.6l.3-2.4a7 7 0 0 0 2-1.2l2.2.9 2-3.4-1.9-1.5c.07-.4.1-.8.1-1.3Z"
        stroke={active ? "#0d9488" : "#94a3b8"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

const TABS = [
  { href: "/", label: "药箱", icon: "home" as const },
  { href: "/todo", label: "待办", icon: "clock" as const },
  { href: "/add", label: "添加", icon: "plus" as const },
  { href: "/members", label: "成员", icon: "users" as const },
  { href: "/settings", label: "设置", icon: "settings" as const },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-1.5">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          if (tab.icon === "plus") {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center gap-0.5 -mt-5"
                aria-label="添加"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-600 shadow-lg shadow-teal-600/30">
                  {ICONS.plus()}
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5"
            >
              {ICONS[tab.icon](active)}
              <span
                className={`text-[11px] ${
                  active ? "text-teal-600 font-medium" : "text-slate-400"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
