"use client";
import { useState } from "react";
import Logo from "./Logo";
import { SupervisorProfile } from "./SupervisorPortal";

export default function SupervisorNav({
  supervisor,
  tab,
  setTab,
  halaqatCount,
  recordsCount,
  onResetHalaqa,
  onLogout,
}: {
  supervisor: SupervisorProfile;
  tab: "halaqat" | "students_eval" | "profile";
  setTab: (t: "halaqat" | "students_eval" | "profile") => void;
  halaqatCount: number;
  recordsCount: number;
  onResetHalaqa: () => void;
  onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="bg-gradient-to-l from-blue-950 via-blue-900 to-blue-800 text-white px-4 py-3.5 sticky top-0 z-20 shadow-md rounded-b-3xl">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Logo size="sm" light />
          <button onClick={() => setMenuOpen(!menuOpen)} className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl font-bold border border-white/20">☰</button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 flex justify-start" onClick={() => setMenuOpen(false)}>
          <div className="w-80 bg-slate-50 h-full shadow-2xl flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="bg-gradient-to-l from-blue-950 to-blue-800 text-white p-6 rounded-bl-3xl">
                <p className="font-black text-lg">{supervisor.full_name}</p>
                <p className="text-xs text-blue-200 mt-0.5">المشرف العام للحلقات</p>
              </div>
              <div className="p-4 space-y-2.5 mt-2">
                <button onClick={() => { setTab("halaqat"); onResetHalaqa(); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>الحلقات والمعلمون ({halaqatCount})</span><span>‹</span></button>
                <button onClick={() => { setTab("students_eval"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>تقييم الطلاب ({recordsCount})</span><span>‹</span></button>
                <button onClick={() => { setTab("profile"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>ملفي الشخصي</span><span>‹</span></button>
              </div>
            </div>
            <div className="p-4">
              <button onClick={onLogout} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-red-100 flex justify-between items-center text-red-600 font-bold"><span>تسجيل الخروج</span><span>‹</span></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}