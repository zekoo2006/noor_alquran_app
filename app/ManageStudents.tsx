"use client";
import { useState } from "react";
import { RegisteredStudent } from "./StudentPortal";

export default function ManageStudents({
  students,
  onAddStudent,
  onDeleteStudent,
}: {
  students: RegisteredStudent[];
  onAddStudent: (data: Omit<RegisteredStudent, "id">) => Promise<void>;
  onDeleteStudent: (id: number) => Promise<void>;
}) {
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    national_id: "",
    birth_date: "",
    parent_phone: "",
    student_phone: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.username) return;
    setSaving(true);
    await onAddStudent(form);
    setForm({ full_name: "", username: "", national_id: "", birth_date: "", parent_phone: "", student_phone: "" });
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border space-y-4">
        <h2 className="text-lg font-bold text-emerald-800 border-b pb-2">تسجيل طالب جديد في الحلقة</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="اسم الطالب الكامل *" className="p-2.5 border rounded-lg" />
          <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.trim() })} placeholder="اسم المستخدم للدخول (إنجليزي) *" className="p-2.5 border rounded-lg" />
          <input value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })} placeholder="رقم الهوية / الإقامة" className="p-2.5 border rounded-lg" />
          <div>
            <label className="block text-xs text-slate-500 mb-1">تاريخ الميلاد</label>
            <input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">جوال ولي الأمر (مثال: 966500000000)</label>
            <input required value={form.parent_phone} onChange={(e) => setForm({ ...form, parent_phone: e.target.value })} placeholder="9665..." className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">جوال الطالب (اختياري)</label>
            <input value={form.student_phone} onChange={(e) => setForm({ ...form, student_phone: e.target.value })} placeholder="9665..." className="w-full p-2 border rounded-lg" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl">
          {saving ? "جاري الإضافة..." : "حفظ بيانات الطالب"}
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b font-bold">قائمة الطلاب المسجلين ({students.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">الاسم الكامل</th>
                <th className="p-3">اسم المستخدم</th>
                <th className="p-3">الهوية</th>
                <th className="p-3">الميلاد</th>
                <th className="p-3">جوال ولي الأمر</th>
                <th className="p-3">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-bold">{s.full_name}</td>
                  <td className="p-3 text-emerald-700 font-mono">{s.username}</td>
                  <td className="p-3">{s.national_id || "-"}</td>
                  <td className="p-3">{s.birth_date || "-"}</td>
                  <td className="p-3" dir="ltr">{s.parent_phone || "-"}</td>
                  <td className="p-3">
                    <button onClick={() => onDeleteStudent(s.id)} className="text-red-600">حذف</button>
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