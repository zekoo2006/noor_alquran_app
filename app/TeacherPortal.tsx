"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import ReportsTab, { StudentRecord } from "./ReportsTab";
import { RegisteredStudent } from "./StudentPortal";
import ManageStudents from "./ManageStudents";
import DailyForm from "./DailyForm";
import TeacherNav from "./TeacherNav";
import MonthlyExamsTab from "./MonthlyExamsTab";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export interface TeacherProfile { id: number; full_name: string; username: string; national_id: string; halaqa_name: string; phone?: string; }

export default function TeacherPortal({ teacher, studentsList, records, onReload, onLogout }: {
  teacher: TeacherProfile; studentsList: RegisteredStudent[]; records: StudentRecord[]; onReload: () => Promise<void>; onLogout: () => void;
}) {
  const [tab, setTab] = useState<"halaqa" | "students" | "reports" | "exams" | "profile">("halaqa");
  const [halaqaOpened, setHalaqaOpened] = useState(true);
  const [activeStudent, setActiveStudent] = useState<RegisteredStudent | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const todayStr = new Date().toLocaleDateString("en-CA");
  const hijriToday = new Date().toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const presentDays = records.filter((r) => r.attendance === "حاضر").length;
  const totalAyahs = records.reduce((s, r) => (r.surah !== "-" && r.to_ayah >= r.from_ayah ? s + (r.to_ayah - r.from_ayah + 1) : s), 0);
  const doneToday = studentsList.filter((st) => records.some((r: any) => (r.username?.toLowerCase() === st.username?.toLowerCase() || r.name === st.full_name) && r.created_at?.startsWith(todayStr))).length;
  const pct = studentsList.length > 0 ? Math.round((doneToday / studentsList.length) * 100) : 0;
  const filtered = studentsList.filter((s) => s.full_name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div dir="rtl" className="min-h-screen font-sans text-slate-800">
      <TeacherNav teacher={teacher} hijriToday={hijriToday} tab={tab} setTab={setTab} studentsCount={studentsList.length} recordsCount={records.length} onResetStudent={() => setActiveStudent(null)} onLogout={onLogout} />
      <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        <div className="flex justify-between items-center px-1"><h2 className="text-lg font-black text-blue-950">الإحصائيات</h2><span className="bg-white/90 text-blue-900 text-xs font-bold px-3.5 py-1.5 rounded-full border border-blue-200">{hijriToday}</span></div>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 text-center"><p className="text-xs text-slate-500 font-bold">أيام الحضور</p><p className="text-2xl font-black text-blue-900 mt-1">{presentDays}</p></div>
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 text-center"><p className="text-xs text-slate-500 font-bold">آيات الحفظ</p><p className="text-2xl font-black text-blue-900 mt-1">{totalAyahs}</p></div>
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 text-center"><p className="text-xs text-slate-500 font-bold">الطلاب</p><p className="text-2xl font-black text-blue-900 mt-1">{studentsList.length}</p></div>
        </div>
        {tab === "exams" && <MonthlyExamsTab studentsList={studentsList} records={records} teacherUsername={teacher.username} />}
        {tab === "profile" && (
          <div className="bg-white/95 p-6 rounded-3xl border border-blue-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-blue-50/50 rounded-xl">الاسم: <b>{teacher.full_name}</b></div>
            <div className="p-3 bg-blue-50/50 rounded-xl">المستخدم: <b className="text-blue-700">{teacher.username}</b></div>
            <div className="p-3 bg-blue-50/50 rounded-xl">الهوية: <b>{teacher.national_id || "-"}</b></div>
            <div className="p-3 bg-blue-50/50 rounded-xl">الحلقة: <b>{teacher.halaqa_name}</b></div>
          </div>
        )}
        {tab === "students" && <ManageStudents students={studentsList} onAddStudent={async (d) => { await supabase.from("registered_students").insert([d]); await onReload(); }} onDeleteStudent={async (id) => { await supabase.from("registered_students").delete().eq("id", id); await onReload(); }} />}
        {tab === "halaqa" && (
          <div className="space-y-5">
            <div className="bg-white/95 rounded-3xl border border-blue-100 shadow-md p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div><span className="bg-blue-50 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">الحلقة النشطة</span><h3 className="text-xl font-black text-blue-950 mt-2">{teacher.halaqa_name}</h3><p className="text-xs text-slate-500 mt-1">عدد الطلاب: <b>{studentsList.length}</b></p></div>
                <div className="w-12 h-12 rounded-2xl bg-blue-800 text-white flex items-center justify-center font-black">نور</div>
              </div>
              <div className="space-y-1"><div className="flex justify-between text-xs font-bold"><span>الإنجاز اليومي</span><span className="text-blue-800">{pct}%</span></div><div className="w-full h-2 bg-blue-100 rounded-full"><div className="h-full bg-blue-800 rounded-full" style={{ width: `${pct}%` }} /></div></div>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => { setHalaqaOpened(!halaqaOpened); setActiveStudent(null); }} className="py-2 rounded-xl border-2 border-blue-800 text-blue-900 font-bold text-xs">{halaqaOpened ? "إخفاء" : "الطلاب"}</button>
                <button type="button" onClick={() => setTab("exams")} className="py-2 rounded-xl bg-amber-600 text-white font-bold text-xs">الاختبارات</button>
                <button type="button" onClick={() => setTab("reports")} className="py-2 rounded-xl bg-blue-800 text-white font-bold text-xs">التقارير</button>
              </div>
            </div>
            {activeStudent ? (
              <DailyForm student={activeStudent} halaqaName={teacher.halaqa_name} teacherUsername={teacher.username} teacherFullName={teacher.full_name} onSaved={onReload} onCancel={() => setActiveStudent(null)} />
            ) : halaqaOpened && (
              <div className="bg-white/95 rounded-3xl border border-blue-100 overflow-hidden">
                <div className="p-3 border-b flex gap-2 justify-between bg-blue-50/40"><input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="بحث..." className="px-3 py-1.5 bg-white border rounded-xl text-xs w-full sm:w-60" /><button onClick={() => setTab("students")} className="text-xs bg-blue-800 text-white px-3 py-1.5 rounded-xl font-bold shrink-0">+ طالب</button></div>
                <div className="divide-y">
                  {filtered.map((st) => {
                    const done = records.find((r: any) => (r.username?.toLowerCase() === st.username?.toLowerCase() || r.name === st.full_name) && r.created_at?.startsWith(todayStr));
                    return (
                      <div key={st.id} onClick={() => setActiveStudent(st)} className="p-3.5 flex justify-between items-center hover:bg-blue-50/60 cursor-pointer">
                        <div><p className="font-bold text-sm">{st.full_name}</p><p className="text-xs text-slate-500">{st.username}</p></div>
                        <div className="flex items-center gap-2"><span className={`text-xs font-bold px-2.5 py-1 rounded-full ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{done ? `تم (${done.attendance})` : "لم يُرصد"}</span><span className="bg-blue-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl">رصد ◂</span></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
        {tab === "reports" && <ReportsTab records={records} onDelete={(id) => { supabase.from("students").delete().eq("id", id).then(() => onReload()); }} />}
      </main>
    </div>
  );
}