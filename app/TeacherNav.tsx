"use client";
import { useState } from "react";
import Logo from "./Logo";
import { TeacherProfile } from "./TeacherPortal";

type TabType = "halaqa" | "students" | "reports" | "exams" | "profile";

export default function TeacherNav({ teacher, hijriToday, tab, setTab, studentsCount, recordsCount, onResetStudent, onLogout }: {
  teacher: TeacherProfile; hijriToday: string; tab: TabType; setTab: (t: TabType) => void;
  studentsCount: number; recordsCount: number; onResetStudent: () => void; onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="bg-gradient-to-l from-blue-950 via-blue-900 to-blue-800 text-white px-4 py-3.5 sticky top-0 z-20 shadow-md rounded-b-3xl">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Logo size="sm" light />
          <p className="hidden md:block text-xs text-blue-200">{hijriToday}</p>
          <button onClick={() => setMenuOpen(!menuOpen)} className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl font-bold border border-white/20">☰</button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 flex justify-start" onClick={() => setMenuOpen(false)}>
          <div className="w-80 bg-slate-50 h-full shadow-2xl flex flex-col justify-between overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="bg-gradient-to-l from-blue-950 to-blue-800 text-white p-6 rounded-bl-3xl flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-2xl font-black">{teacher.full_name.charAt(0)}</div>
                <div><p className="font-black text-base">{teacher.full_name}</p><p className="text-xs text-blue-200 mt-0.5">{teacher.halaqa_name}</p></div>
              </div>
              <div className="p-4 space-y-2.5 mt-2">
                <button onClick={() => { setTab("halaqa"); onResetStudent(); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>حلقاتي وطلابي</span><span>‹</span></button>
                <button onClick={() => { setTab("exams"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-amber-200 flex justify-between items-center font-bold text-amber-900"><span>الاختبارات والتقييم الشهري</span><span>‹</span></button>
                <button onClick={() => { setTab("students"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>إدارة الطلاب ({studentsCount})</span><span>‹</span></button>
                <button onClick={() => { setTab("reports"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>التقارير اليومية ({recordsCount})</span><span>‹</span></button>
                <button onClick={() => { setTab("profile"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>ملفي الشخصي</span><span>‹</span></button>
              </div>
            </div>
            <div className="p-4"><button onClick={onLogout} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-red-100 flex justify-between items-center text-red-600 font-bold"><span>تسجيل خروج</span><span>‹</span></button></div>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-blue-100 px-2 py-2 z-20 md:hidden shadow-lg">
        <div className="max-w-md mx-auto flex justify-around items-center">
          <button onClick={() => { setTab("halaqa"); onResetStudent(); }} className={`px-3 py-2 rounded-2xl text-xs font-bold ${tab === "halaqa" ? "bg-blue-800 text-white shadow" : "text-slate-600"}`}>الرئيسية</button>
          <button onClick={() => setTab("exams")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${tab === "exams" ? "bg-amber-600 text-white shadow" : "text-amber-900"}`}>الاختبارات</button>
          <button onClick={() => setTab("reports")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${tab === "reports" ? "bg-blue-800 text-white shadow" : "text-slate-600"}`}>التقارير</button>
          <button onClick={() => setTab("students")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${tab === "students" ? "bg-blue-800 text-white shadow" : "text-slate-600"}`}>الطلاب</button>
        </div>
      </div>
    </>
  );
}