"use client";
import { getGradeBadge } from "./SupervisorEvalTab";

export interface StudentRecord {
  id: number;
  created_at: string;
  name: string;
  attendance: string;
  surah: string;
  from_ayah: number;
  to_ayah: number;
  grade: string;
  review_surah: string;
  review_ayat: string;
  listener_name?: string;
}

export default function ReportsTab({
  records,
  onDelete,
}: {
  records: StudentRecord[];
  onDelete: (id: number) => void;
}) {
  const present = records.filter((r) => r.attendance === "حاضر").length;
  const late = records.filter((r) => r.attendance === "متأخر").length;
  const absent = records.filter((r) => r.attendance === "غائب").length;

  const formatHijriDate = (iso: string) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString("ar-SA-u-ca-islamic-umalqura", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm text-center">
          <p className="text-slate-500 text-xs font-bold">إجمالي السجلات</p>
          <p className="text-2xl font-black text-blue-950 mt-1">{records.length}</p>
        </div>
        <div className="bg-white/95 p-4 rounded-2xl border border-emerald-200 shadow-sm text-center">
          <p className="text-emerald-700 text-xs font-bold">حاضر</p>
          <p className="text-2xl font-black text-emerald-800 mt-1">{present}</p>
        </div>
        <div className="bg-white/95 p-4 rounded-2xl border border-amber-200 shadow-sm text-center">
          <p className="text-amber-700 text-xs font-bold">متأخر</p>
          <p className="text-2xl font-black text-amber-800 mt-1">{late}</p>
        </div>
        <div className="bg-white/95 p-4 rounded-2xl border border-red-200 shadow-sm text-center">
          <p className="text-red-700 text-xs font-bold">غائب</p>
          <p className="text-2xl font-black text-red-800 mt-1">{absent}</p>
        </div>
      </div>

      <div className="bg-white/95 rounded-3xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="p-5 border-b border-blue-100 flex justify-between items-center bg-blue-50/40">
          <h2 className="text-lg font-black text-blue-950">تقرير الحضور والحفظ والمراجعة</h2>
          <button
            onClick={() => window.print()}
            className="bg-blue-800 hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm"
          >
            طباعة التقرير
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-blue-50 text-blue-950">
              <tr>
                <th className="p-3.5">التاريخ الهجري</th>
                <th className="p-3.5">الطالب</th>
                <th className="p-3.5">الحضور</th>
                <th className="p-3.5">الحفظ الجديد</th>
                <th className="p-3.5">المراجعة (بالأحزاب)</th>
                <th className="p-3.5">المستمع</th>
                <th className="p-3.5">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-blue-50/40">
                  <td className="p-3.5 text-xs text-slate-600 font-semibold">{formatHijriDate(rec.created_at)}</td>
                  <td className="p-3.5 font-bold text-slate-900">{rec.name}</td>
                  <td className="p-3.5 font-bold">{rec.attendance || "حاضر"}</td>
                  <td className="p-3.5">
                    {rec.surah && rec.surah !== "-" ? (
                      <div className="flex items-center gap-2">
                        <span>{rec.surah} ({rec.from_ayah}-{rec.to_ayah})</span>
                        {getGradeBadge(rec.grade)}
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="p-3.5">
                    {rec.review_surah && rec.review_surah !== "-" ? (
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-blue-900">{rec.review_surah}</span>
                        {rec.review_ayat && rec.review_ayat !== "-" && getGradeBadge(rec.review_ayat.replace("التقدير: ", ""))}
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="p-3.5 text-xs font-bold text-slate-700">{rec.listener_name || "-"}</td>
                  <td className="p-3.5">
                    <button onClick={() => onDelete(rec.id)} className="text-red-600 hover:underline text-xs font-bold">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}