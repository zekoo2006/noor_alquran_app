"use client";
import { useState } from "react";
import { StudentRecord } from "./ReportsTab";
import { getGradeBadge } from "./SupervisorEvalTab";
import StudentNav from "./StudentNav";
import MonthlyExamsTab from "./MonthlyExamsTab";

export interface RegisteredStudent {
  id: number;
  full_name: string;
  username: string;
  national_id: string;
  birth_date: string;
  parent_phone: string;
  student_phone: string;
}

export default function StudentPortal({ student, records, halaqaName, teacherPhone, onLogout }: {
  student: RegisteredStudent;
  records: (StudentRecord & { listener_name?: string })[];
  halaqaName: string;
  teacherPhone: string;
  onLogout: () => void;
}) {
  const [view, setView] = useState<"records" | "exams" | "profile">("records");

  const present = records.filter((r) => r.attendance === "حاضر").length;
  const totalAyahs = records.reduce((sum, r) => (r.surah !== "-" && r.to_ayah >= r.from_ayah ? sum + (r.to_ayah - r.from_ayah + 1) : sum), 0);
  const formatHijriDate = (iso: string) => iso ? new Date(iso).toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "-";

  const contactTeacher = () => {
    if (!teacherPhone) return alert("رقم جوال المعلم غير مسجل حالياً.");
    const phone = teacherPhone.replace(/[^0-9]/g, "");
    const msg = `السلام عليكم شيخنا الفاضل، أنا الطالب (${student.full_name}) من (${halaqaName}).`;
    window.open("https://api." + "whatsapp.com" + "/send?phone=" + phone + "&text=" + encodeURIComponent(msg), "_blank");
  };

  return (
    <div dir="rtl" className="min-h-screen font-sans text-slate-800">
      <StudentNav student={student} halaqaName={halaqaName} view={view} setView={setView} onContactTeacher={contactTeacher} onLogout={onLogout} />
      <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        <div className="bg-gradient-to-l from-blue-900 via-blue-800 to-sky-700 text-white p-6 rounded-3xl shadow-md">
          <div className="flex justify-between items-center">
            <span className="bg-white/20 text-xs px-3 py-1 rounded-full">{halaqaName}</span>
            <span className="text-xs text-blue-100">{formatHijriDate(new Date().toISOString())}</span>
          </div>
          <h1 className="text-2xl font-black mt-2.5">الطالب: {student.full_name}</h1>
        </div>

        {view === "exams" ? (
          <MonthlyExamsTab records={records} readOnlyStudentUsername={student.username} />
        ) : view === "profile" ? (
          <div className="bg-white/95 p-6 rounded-3xl border border-blue-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm shadow-sm">
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">الاسم: <b>{student.full_name}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">اسم المستخدم: <b className="text-blue-700">{student.username}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">الهوية: <b>{student.national_id || "-"}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">الميلاد: <b>{student.birth_date || "-"}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">جوال ولي الأمر: <b dir="ltr">{student.parent_phone || "-"}</b></div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-slate-500 text-xs font-bold">أيام الحضور</p><p className="text-2xl font-black text-blue-900 mt-1">{present}</p></div>
              <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-slate-500 text-xs font-bold">آيات الحفظ</p><p className="text-2xl font-black text-blue-900 mt-1">{totalAyahs}</p></div>
              <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-slate-500 text-xs font-bold">إجمالي السجلات</p><p className="text-2xl font-black text-blue-900 mt-1">{records.length}</p></div>
            </div>

            <div className="bg-white/95 rounded-3xl shadow-sm border border-blue-100 overflow-hidden">
              <div className="p-4 border-b border-blue-100 font-black text-blue-950 bg-blue-50/40 flex justify-between items-center">
                <span>سجل الحضور والحفظ والمراجعة</span>
                <button onClick={() => setView("exams")} className="bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">الاختبارات الشهرية</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-blue-50 text-blue-950">
                    <tr><th className="p-3.5">اليوم والتاريخ الهجري</th><th className="p-3.5">الحالة</th><th className="p-3.5">الحفظ الجديد</th><th className="p-3.5">تقدير الحفظ</th><th className="p-3.5">المراجعة (بالأحزاب)</th><th className="p-3.5">المستمع</th></tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50">
                    {records.map((rec) => (
                      <tr key={rec.id} className="hover:bg-blue-50/40">
                        <td className="p-3.5 text-xs text-slate-600 font-semibold">{formatHijriDate(rec.created_at)}</td>
                        <td className="p-3.5 font-bold">{rec.attendance}</td>
                        <td className="p-3.5">{rec.surah !== "-" ? `${rec.surah} (${rec.from_ayah}-${rec.to_ayah})` : "-"}</td>
                        <td className="p-3.5">{getGradeBadge(rec.grade)}</td>
                        <td className="p-3.5">{rec.review_surah !== "-" ? <div className="flex items-center gap-2"><span className="font-bold text-blue-900">{rec.review_surah}</span>{rec.review_ayat && rec.review_ayat !== "-" && getGradeBadge(rec.review_ayat.replace("التقدير: ", ""))}</div> : "-"}</td>
                        <td className="p-3.5 text-xs font-bold text-slate-700">{rec.listener_name || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}