"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import SupervisorNav from "./SupervisorNav";
import { TeacherProfile } from "./TeacherPortal";
import { StudentRecord } from "./ReportsTab";
import SupervisorEvalTab, { HalaqaTeachersTable } from "./SupervisorEvalTab";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export interface SupervisorProfile {
  id: number;
  full_name: string;
  username: string;
  national_id: string;
  phone: string;
}

export const formatHijri = (iso?: string) => {
  const date = iso ? new Date(iso) : new Date();
  return date.toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

export default function SupervisorPortal({
  supervisor,
  teachersList,
  records,
  onReload,
  onLogout,
}: {
  supervisor: SupervisorProfile;
  teachersList: (TeacherProfile & { last_login?: string })[];
  records: (StudentRecord & { teacher_username?: string; listener_name?: string })[];
  onReload: () => Promise<void>;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<"halaqat" | "students_eval" | "profile">("halaqat");
  const [showAddBox, setShowAddBox] = useState(false);
  const [selectedHalaqa, setSelectedHalaqa] = useState<string | null>(null);
  const [searchHalaqa, setSearchHalaqa] = useState("");
  const [form, setForm] = useState({ full_name: "", username: "", national_id: "", halaqa_name: "", phone: "" });
  const [saving, setSaving] = useState(false);

  const uniqueHalaqat = Array.from(new Set(teachersList.map((t) => t.halaqa_name).filter(Boolean)));
  const filteredHalaqat = uniqueHalaqat.filter((h) => h.toLowerCase().includes(searchHalaqa.toLowerCase()));

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.username) return;
    setSaving(true);
    const { error } = await supabase.from("teachers").insert([form]);
    if (!error) {
      setForm({ full_name: "", username: "", national_id: "", halaqa_name: "", phone: "" });
      setShowAddBox(false);
      await onReload();
      alert("تم إضافة الحلقة والمعلم بنجاح!");
    }
    setSaving(false);
  };

  return (
    <div dir="rtl" className="min-h-screen font-sans text-slate-800">
      <SupervisorNav supervisor={supervisor} tab={tab} setTab={setTab} halaqatCount={uniqueHalaqat.length} recordsCount={records.length} onResetHalaqa={() => setSelectedHalaqa(null)} onLogout={onLogout} />

      <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        <header className="bg-gradient-to-l from-blue-950 via-blue-800 to-blue-700 text-white p-6 rounded-3xl shadow-md">
          <span className="bg-white/20 text-xs px-3 py-1 rounded-full">{formatHijri()}</span>
          <h1 className="text-2xl font-bold mt-2">مرحباً فضيلة المشرف، {supervisor.full_name}</h1>
        </header>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-xs text-slate-500 font-bold">الحلقات النشطة</p><p className="text-2xl font-black text-blue-900 mt-1">{uniqueHalaqat.length}</p></div>
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-xs text-slate-500 font-bold">المعلمون</p><p className="text-2xl font-black text-blue-900 mt-1">{teachersList.length}</p></div>
          <div className="bg-white/95 p-4 rounded-2xl border border-blue-100 shadow-sm"><p className="text-xs text-slate-500 font-bold">سجلات التسميع</p><p className="text-2xl font-black text-blue-900 mt-1">{records.length}</p></div>
        </div>

        {tab === "profile" && (
          <div className="bg-white/95 p-6 rounded-3xl border border-blue-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm shadow-sm">
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">الاسم: <b>{supervisor.full_name}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">اسم المستخدم: <b className="text-blue-700">{supervisor.username}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">رقم الهوية: <b>{supervisor.national_id || "-"}</b></div>
            <div className="p-3.5 bg-blue-50/50 rounded-2xl">الجوال: <b dir="ltr">{supervisor.phone || "-"}</b></div>
          </div>
        )}

        {tab === "students_eval" && <SupervisorEvalTab records={records} />}

        {tab === "halaqat" && (
          <div className="space-y-5">
            <div onClick={() => setShowAddBox(!showAddBox)} className="cursor-pointer bg-white/95 p-5 rounded-3xl border-2 border-dashed border-blue-300 hover:border-blue-600 flex justify-between items-center shadow-sm">
              <div><h2 className="text-lg font-black text-blue-950">+ إضافة حلقة أو إسناد معلم جديد</h2><p className="text-xs text-slate-500">اضغط لفتح نموذج إضافة حلقة جديدة ومعلمها</p></div>
              <span className="bg-blue-800 text-white text-xs font-bold px-4 py-2 rounded-xl">{showAddBox ? "إغلاق ▲" : "فتح الإضافة ▼"}</span>
            </div>

            {showAddBox && (
              <form onSubmit={handleAddTeacher} className="bg-white/95 p-6 rounded-3xl border border-blue-200 grid grid-cols-1 md:grid-cols-3 gap-3 shadow-sm">
                <input required value={form.halaqa_name} onChange={(e) => setForm({ ...form, halaqa_name: e.target.value })} placeholder="اسم الحلقة *" className="p-2.5 border border-blue-200 rounded-xl" />
                <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="اسم المعلم *" className="p-2.5 border border-blue-200 rounded-xl" />
                <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.trim() })} placeholder="اسم مستخدم المعلم *" className="p-2.5 border border-blue-200 rounded-xl" />
                <input value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })} placeholder="رقم الهوية" className="p-2.5 border border-blue-200 rounded-xl" />
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="الجوال (9665...)" className="p-2.5 border border-blue-200 rounded-xl" />
                <button type="submit" disabled={saving} className="bg-blue-800 text-white font-bold rounded-xl py-2.5">{saving ? "جاري الحفظ..." : "حفظ الحلقة"}</button>
              </form>
            )}

            <input type="text" value={searchHalaqa} onChange={(e) => setSearchHalaqa(e.target.value)} placeholder="ابحث عن حلقة..." className="w-full p-3.5 bg-white/95 border border-blue-200 rounded-2xl text-sm shadow-xs focus:outline-none focus:border-blue-600" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredHalaqat.map((hName) => {
                const count = teachersList.filter((t) => t.halaqa_name === hName).length;
                const active = selectedHalaqa === hName;
                return (
                  <div key={hName} onClick={() => setSelectedHalaqa(active ? null : hName)} className={`cursor-pointer p-5 rounded-3xl border-2 transition shadow-sm ${active ? "bg-blue-900 text-white border-blue-950" : "bg-white/95 border-blue-100 hover:border-blue-400"}`}>
                    <div className="flex justify-between items-center">
                      <div><h3 className="text-lg font-black">{hName}</h3><p className={`text-xs mt-1 ${active ? "text-blue-200" : "text-slate-500"}`}>عدد المعلمين: <b>{count}</b></p></div>
                      <span className="bg-blue-50 text-blue-900 text-xs font-black px-3 py-1.5 rounded-xl">حلقة</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedHalaqa && (
              <HalaqaTeachersTable halaqaName={selectedHalaqa} teachers={teachersList.filter((t) => t.halaqa_name === selectedHalaqa)} records={records} onDeleteTeacher={async (id) => { await supabase.from("teachers").delete().eq("id", id); await onReload(); }} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}