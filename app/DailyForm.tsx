"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { RegisteredStudent } from "./StudentPortal";
import { QURAN_SURAHS, QURAN_AHZAB } from "./quranData";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function DailyForm({
  student,
  halaqaName,
  teacherUsername,
  teacherFullName,
  onSaved,
  onCancel,
}: {
  student: RegisteredStudent;
  halaqaName: string;
  teacherUsername: string;
  teacherFullName?: string;
  onSaved: () => Promise<void>;
  onCancel: () => void;
}) {
  const [attendance, setAttendance] = useState("حاضر");
  const [surah, setSurah] = useState("الفاتحة");
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(7);
  const [grade, setGrade] = useState("ممتاز");

  const [hasReview, setHasReview] = useState(true);
  const [fromHizb, setFromHizb] = useState(QURAN_AHZAB[0]);
  const [toHizb, setToHizb] = useState(QURAN_AHZAB[1]);
  const [revGrade, setRevGrade] = useState("ممتاز");
  const [listenerName, setListenerName] = useState(teacherFullName || "");
  const [loading, setLoading] = useState(false);

  const selectedSurahObj = QURAN_SURAHS.find((s) => s.name === surah) || QURAN_SURAHS[0];

  const getHijriToday = () =>
    new Date().toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const sendWhatsApp = (status: string) => {
    if (!student.parent_phone) return alert("لا يوجد رقم جوال مسجل لولي الأمر.");
    const phone = student.parent_phone.replace(/[^0-9]/g, "");
    const todayHijri = getHijriToday();
    const msg =
      status === "غائب"
        ? `السلام عليكم ولي أمر الطالب (${student.full_name})، نفيدكم بتغيب ابنكم عن (${halaqaName}) اليوم ${todayHijri}.`
        : `السلام عليكم ولي أمر الطالب (${student.full_name})، نفيدكم بحضور ابنكم اليوم ${todayHijri} في (${halaqaName}) وإنجازه للتسميع.`;
    window.open("https://api." + "whatsapp.com" + "/send?phone=" + phone + "&text=" + encodeURIComponent(msg), "_blank");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const isAbsent = attendance === "غائب";
    const revRange = hasReview ? `من (${fromHizb}) إلى (${toHizb})` : "-";
    const revDetails = hasReview ? revGrade : "-";

    const { error } = await supabase.from("students").insert([
      {
        name: student.full_name,
        username: student.username.trim().toLowerCase(),
        teacher_username: teacherUsername.trim().toLowerCase(),
        attendance,
        surah: isAbsent ? "-" : surah,
        from_ayah: isAbsent ? 0 : fromAyah,
        to_ayah: isAbsent ? 0 : toAyah,
        grade: isAbsent ? "-" : grade,
        review_surah: isAbsent ? "-" : revRange,
        review_ayat: isAbsent ? "-" : revDetails,
        listener_name: isAbsent || !hasReview ? "-" : listenerName.trim() || "-",
      },
    ]);

    if (!error) {
      await onSaved();
      if (isAbsent && student.parent_phone && confirm("تم تسجيل الغياب. هل تريد إرسال واتساب لولي الأمر؟")) {
        sendWhatsApp("غائب");
      } else {
        alert(`تم حفظ سجل الطالب (${student.full_name}) بنجاح!`);
      }
      onCancel();
    } else {
      alert("خطأ أثناء الحفظ: " + error.message);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSave} className="bg-white/95 backdrop-blur p-6 rounded-3xl border-2 border-blue-600 shadow-xl space-y-5">
      <div className="flex justify-between items-center border-b border-blue-100 pb-3">
        <div>
          <span className="text-xs text-blue-600 font-bold">رصد التسميع والحضور للطالب</span>
          <h3 className="text-xl font-black text-blue-950">{student.full_name}</h3>
        </div>
        <button type="button" onClick={onCancel} className="text-slate-600 hover:text-red-600 font-bold text-sm px-3.5 py-1.5 rounded-xl bg-slate-100">رجوع ✕</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">حالة الحضور اليومي</label>
          <select value={attendance} onChange={(e) => setAttendance(e.target.value)} className="w-full p-3 border border-blue-200 rounded-xl font-bold bg-blue-50/50">
            <option value="حاضر">حاضر</option><option value="متأخر">متأخر</option><option value="مستأذن">مستأذن</option><option value="غائب">غائب</option>
          </select>
        </div>
        <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100 flex justify-between items-center text-xs">
          <span>ولي الأمر: <b dir="ltr">{student.parent_phone || "غير مسجل"}</b></span>
          <button type="button" onClick={() => sendWhatsApp(attendance)} className="bg-sky-600 hover:bg-sky-700 text-white px-3.5 py-2 rounded-xl font-bold shadow-sm">إرسال واتساب</button>
        </div>
      </div>

      {attendance !== "غائب" && (
        <div className="space-y-4">
          <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-100 space-y-3">
            <h4 className="font-bold text-blue-950 text-sm">1. الحفظ الجديد (الدرس - بالسور والآيات)</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <select value={surah} onChange={(e) => { const s = QURAN_SURAHS.find((x) => x.name === e.target.value); setSurah(e.target.value); setFromAyah(1); setToAyah(s ? s.ayahs : 1); }} className="p-2.5 bg-white border border-blue-200 rounded-xl font-bold">
                {QURAN_SURAHS.map((s) => <option key={s.number} value={s.name}>{s.number}. {s.name}</option>)}
              </select>
              <select value={fromAyah} onChange={(e) => setFromAyah(Number(e.target.value))} className="p-2.5 bg-white border border-blue-200 rounded-xl">
                {Array.from({ length: selectedSurahObj.ayahs }, (_, i) => i + 1).map((n) => <option key={n} value={n}>من آية {n}</option>)}
              </select>
              <select value={toAyah} onChange={(e) => setToAyah(Number(e.target.value))} className="p-2.5 bg-white border border-blue-200 rounded-xl">
                {Array.from({ length: selectedSurahObj.ayahs }, (_, i) => i + 1).map((n) => <option key={n} value={n}>إلى آية {n}</option>)}
              </select>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="p-2.5 bg-white border border-blue-200 rounded-xl font-bold">
                <option value="ممتاز">ممتاز</option><option value="جيد جداً">جيد جداً</option><option value="جيد">جيد</option><option value="لم يحفظ">لم يحفظ</option>
              </select>
            </div>
          </div>

          <div className="bg-sky-50/80 p-4 rounded-2xl border border-sky-200 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-sky-950 text-sm">2. المراجعة اليومية (بأسماء الأحزاب)</h4>
              <label className="flex items-center gap-2 text-xs font-bold text-sky-900 cursor-pointer">
                <input type="checkbox" checked={hasReview} onChange={(e) => setHasReview(e.target.checked)} className="w-4 h-4 accent-blue-700" /> تفعيل المراجعة
              </label>
            </div>
            {hasReview && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-sky-900 mb-1">من الحزب</label>
                  <select value={fromHizb} onChange={(e) => setFromHizb(e.target.value)} className="w-full p-2.5 bg-white border border-sky-200 rounded-xl font-bold text-xs">
                    {QURAN_AHZAB.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-sky-900 mb-1">إلى الحزب</label>
                  <select value={toHizb} onChange={(e) => setToHizb(e.target.value)} className="w-full p-2.5 bg-white border border-sky-200 rounded-xl font-bold text-xs">
                    {QURAN_AHZAB.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <select value={revGrade} onChange={(e) => setRevGrade(e.target.value)} className="p-2.5 bg-white border border-sky-200 rounded-xl font-bold text-sm">
                  <option value="ممتاز">تقدير المراجعة: ممتاز</option><option value="جيد جداً">تقدير المراجعة: جيد جداً</option><option value="جيد">تقدير المراجعة: جيد</option><option value="لم يحفظ">لم يحفظ</option>
                </select>
                <input required={hasReview} value={listenerName} onChange={(e) => setListenerName(e.target.value)} placeholder="اسم المستمع *" className="p-2.5 bg-white border border-sky-200 rounded-xl text-sm font-semibold" />
              </div>
            )}
          </div>
        </div>
      )}

      <button type="submit" disabled={loading} className="w-full bg-gradient-to-l from-blue-900 to-blue-700 hover:from-blue-950 hover:to-blue-800 text-white font-bold py-3.5 rounded-2xl text-lg shadow-md transition">
        {loading ? "جاري الحفظ..." : "حفظ واعتماد الرصد"}
      </button>
    </form>
  );
}