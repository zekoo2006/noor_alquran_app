"use client";
import { useState } from "react";
import Logo from "./Logo";
import { RegisteredStudent } from "./StudentPortal";

type ViewType = "records" | "exams" | "profile";

export default function StudentNav({
  student,
  halaqaName,
  view,
  setView,
  onContactTeacher,
  onLogout,
}: {
  student: RegisteredStudent;
  halaqaName: string;
  view: ViewType;
  setView: (v: ViewType) => void;
  onContactTeacher: () => void;
  onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="bg-gradient-to-l from-blue-950 via-blue-900 to-blue-800 text-white px-4 py-3.5 sticky top-0 z-20 shadow-md rounded-b-3xl">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Logo size="sm" light />
          <button onClick={() => setMenuOpen(!menuOpen)} className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl font-bold border border-white/20">☰</button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 flex justify-start" onClick={() => setMenuOpen(false)}>
          <div className="w-80 bg-slate-50 h-full shadow-2xl flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="bg-gradient-to-l from-blue-950 to-blue-800 text-white p-6 rounded-bl-3xl">
                <p className="font-black text-lg">{student.full_name}</p>
                <p className="text-xs text-blue-200 mt-0.5">{halaqaName}</p>
              </div>
              <div className="p-4 space-y-2.5 mt-2">
                <button onClick={() => { setView("records"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>سجل الحضور والتسميع</span><span>‹</span></button>
                <button onClick={() => { setView("exams"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-amber-200 flex justify-between items-center font-bold text-amber-900"><span>الاختبارات والتقييم الشهري</span><span>‹</span></button>
                <button onClick={() => { setView("profile"); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-blue-100 flex justify-between items-center font-bold"><span>ملفي الشخصي</span><span>‹</span></button>
                <button onClick={() => { onContactTeacher(); setMenuOpen(false); }} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-sky-200 flex justify-between items-center font-bold text-sky-800"><span>التواصل مع المعلم</span><span>‹</span></button>
              </div>
            </div>
            <div className="p-4">
              <button onClick={onLogout} className="w-full bg-white p-3.5 rounded-2xl shadow-xs border border-red-100 flex justify-between items-center text-red-600 font-bold"><span>تسجيل الخروج</span><span>‹</span></button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-blue-100 px-2 py-2 z-20 md:hidden shadow-lg">
        <div className="max-w-md mx-auto flex justify-around items-center">
          <button onClick={() => setView("records")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${view === "records" ? "bg-blue-800 text-white shadow" : "text-slate-600"}`}>سجلاتي</button>
          <button onClick={() => setView("exams")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${view === "exams" ? "bg-amber-600 text-white shadow" : "text-amber-900"}`}>اختباراتي</button>
          <button onClick={onContactTeacher} className="px-3 py-2 rounded-2xl text-xs font-bold text-sky-800">المعلم</button>
          <button onClick={() => setView("profile")} className={`px-3 py-2 rounded-2xl text-xs font-bold ${view === "profile" ? "bg-blue-800 text-white shadow" : "text-slate-600"}`}>حسابي</button>
        </div>
      </div>
    </>
  );
}