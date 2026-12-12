"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { RegisteredStudent } from "./StudentPortal";
import { StudentRecord } from "./ReportsTab";
import { getGradeBadge } from "./SupervisorEvalTab";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function MonthlyExamsTab({ studentsList, records, teacherUsername, readOnlyStudentUsername }: {
  studentsList?: RegisteredStudent[];
  records: StudentRecord[];
  teacherUsername?: string;
  readOnlyStudentUsername?: string;
}) {
  const [exams, setExams] = useState<any[]>([]);
  const [selectedUsername, setSelectedUsername] = useState(studentsList?.[0]?.username || "");
  const [monthName, setMonthName] = useState("رمضان 1447 هـ");
  const [examGrade, setExamGrade] = useState("ممتاز");
  const [monthlyGrade, setMonthlyGrade] = useState("ممتاز");
  const [fileDataUrl, setFileDataUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadExams = async () => {
    let q = supabase.from("monthly_exams").select("*").order("id", { ascending: false });
    if (readOnlyStudentUsername) q = q.eq("student_username", readOnlyStudentUsername.toLowerCase());
    const { data } = await q;
    if (data) setExams(data);
  };

  useEffect(() => { loadExams(); }, [readOnlyStudentUsername]);

  const selectedStudent = studentsList?.find((s) => s.username === selectedUsername);
  const stRecords = records.filter((r: any) => r.username?.toLowerCase() === selectedUsername.toLowerCase() || r.name === selectedStudent?.full_name);
  const presentCount = stRecords.filter((r) => r.attendance === "حاضر").length;
  const absentCount = stRecords.filter((r) => r.attendance === "غائب").length;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFileDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !teacherUsername) return;
    setSaving(true);
    const { error } = await supabase.from("monthly_exams").insert([{
      student_username: selectedStudent.username.toLowerCase(),
      student_name: selectedStudent.full_name,
      teacher_username: teacherUsername.toLowerCase(),
      month_name: monthName,
      exam_grade: examGrade,
      monthly_grade: monthlyGrade,
      attendance_days: presentCount,
      absent_days: absentCount,
      exam_file_url: fileDataUrl || null,
      notes,
    }]);
    if (!error) { alert("تم حفظ الاختبار والتقييم الشهري!"); setFileDataUrl(""); setNotes(""); await loadExams(); }
    else alert("خطأ: " + error.message);
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {!readOnlyStudentUsername && studentsList && (
        <form onSubmit={handleSave} className="bg-white/95 p-6 rounded-3xl border border-blue-200 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-blue-950 border-b pb-2">رصد الاختبار والتقييم الشهري</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select value={selectedUsername} onChange={(e) => setSelectedUsername(e.target.value)} className="p-2.5 border rounded-xl font-bold bg-blue-50/40">
              {studentsList.map((s) => <option key={s.id} value={s.username}>{s.full_name}</option>)}
            </select>
            <input required value={monthName} onChange={(e) => setMonthName(e.target.value)} placeholder="الشهر الهجري *" className="p-2.5 border rounded-xl" />
            <div className="bg-blue-50 p-2.5 rounded-xl flex justify-around items-center text-xs font-bold">
              <span className="text-emerald-700">حضور: {presentCount}</span>
              <span className="text-red-700">غياب: {absentCount}</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select value={examGrade} onChange={(e) => setExamGrade(e.target.value)} className="p-2.5 border rounded-xl font-bold">
              <option value="ممتاز">الاختبار: ممتاز</option><option value="جيد جداً">الاختبار: جيد جداً</option><option value="جيد">الاختبار: جيد</option><option value="مقبول">الاختبار: مقبول</option>
            </select>
            <select value={monthlyGrade} onChange={(e) => setMonthlyGrade(e.target.value)} className="p-2.5 border rounded-xl font-bold">
              <option value="ممتاز">التقدير الشهري: ممتاز</option><option value="جيد جداً">التقدير الشهري: جيد جداً</option><option value="جيد">التقدير الشهري: جيد</option><option value="مقبول">التقدير الشهري: مقبول</option>
            </select>
            <input type="file" accept="image/*,.pdf" onChange={handleFile} className="p-2 text-xs border rounded-xl bg-white" />
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات المعلم الشهرية..." className="w-full p-2.5 border rounded-xl text-sm" />
          <button type="submit" disabled={saving} className="bg-blue-800 text-white font-bold px-6 py-2.5 rounded-xl">{saving ? "جاري الحفظ..." : "حفظ التقييم الشهري"}</button>
        </form>
      )}
      <div className="bg-white/95 rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b font-black text-blue-950 bg-blue-50/40">سجل الاختبارات الشهرية ({exams.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-blue-50 text-blue-950">
              <tr><th className="p-3">الشهر</th><th className="p-3">الطالب</th><th className="p-3">الحضور/الغياب</th><th className="p-3">الاختبار</th><th className="p-3">التقدير الشهري</th><th className="p-3">ورقة الاختبار</th><th className="p-3">ملاحظات</th></tr>
            </thead>
            <tbody className="divide-y">
              {exams.map((ex) => (
                <tr key={ex.id}>
                  <td className="p-3 font-bold text-blue-900">{ex.month_name}</td>
                  <td className="p-3 font-bold">{ex.student_name}</td>
                  <td className="p-3 text-xs">حضور: {ex.attendance_days} | غياب: {ex.absent_days}</td>
                  <td className="p-3">{getGradeBadge(ex.exam_grade)}</td>
                  <td className="p-3">{getGradeBadge(ex.monthly_grade)}</td>
                  <td className="p-3">{ex.exam_file_url ? <a href={ex.exam_file_url} download={`اختبار_${ex.student_name}`} className="bg-sky-600 text-white text-xs font-bold px-3 py-1 rounded-lg">تحميل 📄</a> : "-"}</td>
                  <td className="p-3 text-xs">{ex.notes || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}