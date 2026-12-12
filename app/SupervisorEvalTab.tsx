"use client";
import { StudentRecord } from "./ReportsTab";
import { TeacherProfile } from "./TeacherPortal";

export const getGradeBadge = (grade?: string) => {
  if (!grade || grade === "-") return <span className="text-slate-400">-</span>;
  if (grade === "ممتاز") return <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-black">{grade}</span>;
  if (grade === "جيد جداً") return <span className="text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-black">{grade}</span>;
  if (grade === "جيد") return <span className="text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-full text-xs font-black">{grade}</span>;
  return <span className="text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-black">{grade}</span>;
};

export function HalaqaTeachersTable({
  halaqaName,
  teachers,
  records,
  onDeleteTeacher,
}: {
  halaqaName: string;
  teachers: (TeacherProfile & { last_login?: string })[];
  records: (StudentRecord & { teacher_username?: string })[];
  onDeleteTeacher: (id: number) => void;
}) {
  const todayStr = new Date().toLocaleDateString("en-CA");
  return (
    <div className="bg-white/95 rounded-3xl border border-blue-100 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-blue-100 font-black text-blue-950 bg-blue-50/40">معلمو {halaqaName}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="bg-blue-50 text-blue-950">
            <tr><th className="p-3.5">المعلم</th><th className="p-3.5">المستخدم</th><th className="p-3.5">آخر دخول</th><th className="p-3.5">رصد اليوم</th><th className="p-3.5">حذف</th></tr>
          </thead>
          <tbody className="divide-y divide-blue-50">
            {teachers.map((t) => {
              const done = records.some((r) => r.teacher_username?.toLowerCase() === t.username?.toLowerCase() && r.created_at && new Date(r.created_at).toLocaleDateString("en-CA") === todayStr);
              return (
                <tr key={t.id} className="hover:bg-blue-50/40">
                  <td className="p-3.5 font-bold">{t.full_name}</td>
                  <td className="p-3.5 font-mono text-xs">{t.username}</td>
                  <td className="p-3.5 text-xs">{t.last_login || "لم يدخل بعد"}</td>
                  <td className="p-3.5"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${done ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{done ? "تم الرصد ✓" : "لم يرصد"}</span></td>
                  <td className="p-3.5"><button onClick={() => onDeleteTeacher(t.id)} className="text-red-600 text-xs font-bold">حذف</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SupervisorEvalTab({
  records,
}: {
  records: (StudentRecord & { listener_name?: string })[];
}) {
  const formatHijriDate = (iso: string) =>
    iso ? new Date(iso).toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }) : "-";

  return (
    <div className="bg-white/95 rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-blue-100 font-black text-blue-950 bg-blue-50/40">سجل تقييم ومستوى الطلاب ({records.length})</div>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="bg-blue-50 text-blue-950">
            <tr><th className="p-3.5">التاريخ الهجري</th><th className="p-3.5">الطالب</th><th className="p-3.5">الحضور</th><th className="p-3.5">الحفظ الجديد</th><th className="p-3.5">تقدير الحفظ</th><th className="p-3.5">المراجعة (بالأحزاب)</th><th className="p-3.5">المستمع</th></tr>
          </thead>
          <tbody className="divide-y divide-blue-50">
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-blue-50/40">
                <td className="p-3.5 text-xs text-slate-600">{formatHijriDate(r.created_at)}</td>
                <td className="p-3.5 font-bold">{r.name}</td>
                <td className="p-3.5">{r.attendance}</td>
                <td className="p-3.5">{r.surah !== "-" ? `${r.surah} (${r.from_ayah}-${r.to_ayah})` : "-"}</td>
                <td className="p-3.5">{getGradeBadge(r.grade)}</td>
                <td className="p-3.5">{r.review_surah !== "-" ? <div className="flex items-center gap-2"><span className="font-bold text-blue-900">{r.review_surah}</span>{r.review_ayat && r.review_ayat !== "-" && getGradeBadge(r.review_ayat.replace("التقدير: ", ""))}</div> : "-"}</td>
                <td className="p-3.5 text-xs font-bold">{r.listener_name || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}