"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { StudentRecord } from "./ReportsTab";
import StudentPortal, { RegisteredStudent } from "./StudentPortal";
import TeacherPortal, { TeacherProfile } from "./TeacherPortal";
import SupervisorPortal, { SupervisorProfile } from "./SupervisorPortal";
import Logo from "./Logo";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function NoorApp() {
  const [role, setRole] = useState<"login" | "supervisor" | "teacher" | "student">("login");
  const [loginMode, setLoginMode] = useState<"student" | "teacher" | "supervisor">("student");
  const [usernameInput, setUsernameInput] = useState("");

  const [currentSupervisor, setCurrentSupervisor] = useState<SupervisorProfile | null>(null);
  const [currentStudent, setCurrentStudent] = useState<RegisteredStudent | null>(null);
  const [currentTeacher, setCurrentTeacher] = useState<TeacherProfile | null>(null);

  const [supervisorsList, setSupervisorsList] = useState<SupervisorProfile[]>([]);
  const [teachersList, setTeachersList] = useState<TeacherProfile[]>([]);
  const [studentsList, setStudentsList] = useState<RegisteredStudent[]>([]);
  const [records, setRecords] = useState<StudentRecord[]>([]);

  const loadAllData = async () => {
    const { data: supData } = await supabase.from("supervisors").select("*");
    if (supData) setSupervisorsList(supData);
    const { data: tData } = await supabase.from("teachers").select("*");
    if (tData) setTeachersList(tData);
    const { data: stData } = await supabase.from("registered_students").select("*").order("id", { ascending: false });
    if (stData) setStudentsList(stData);
    const { data: recData } = await supabase.from("students").select("*").order("id", { ascending: false });
    if (recData) setRecords(recData);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = usernameInput.trim().toLowerCase();

    if (loginMode === "supervisor") {
      const foundSup = supervisorsList.find((s) => s.username?.toLowerCase() === clean);
      if (foundSup) { setCurrentSupervisor(foundSup); setRole("supervisor"); }
      else alert("اسم مستخدم المشرف غير صحيح!");
    } else if (loginMode === "teacher") {
      const foundT = teachersList.find((t) => t.username?.toLowerCase() === clean);
      if (foundT) {
        const nowStr = new Date().toLocaleString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
        await supabase.from("teachers").update({ last_login: nowStr }).eq("id", foundT.id);
        await loadAllData();
        setCurrentTeacher(foundT);
        setRole("teacher");
      } else alert("اسم مستخدم المعلم غير صحيح!");
    } else {
      const foundS = studentsList.find((s) => s.username?.toLowerCase() === clean);
      if (foundS) { setCurrentStudent(foundS); setRole("student"); }
      else alert("اسم مستخدم الطالب غير صحيح!");
    }
  };

  if (role === "supervisor" && currentSupervisor) {
    return <SupervisorPortal supervisor={currentSupervisor} teachersList={teachersList} records={records} onReload={loadAllData} onLogout={() => { setRole("login"); setCurrentSupervisor(null); setUsernameInput(""); }} />;
  }

  if (role === "student" && currentStudent) {
    const myRecords = records.filter((r: any) => r.username === currentStudent.username || r.name === currentStudent.full_name);
    const mainTeacher = teachersList[0];
    return <StudentPortal student={currentStudent} records={myRecords} halaqaName={mainTeacher?.halaqa_name || "حلقات نور القرآن"} teacherPhone={mainTeacher?.phone || ""} onLogout={() => { setRole("login"); setCurrentStudent(null); setUsernameInput(""); }} />;
  }

  if (role === "teacher" && currentTeacher) {
    return <TeacherPortal teacher={currentTeacher} studentsList={studentsList} records={records} onReload={loadAllData} onLogout={() => { setRole("login"); setCurrentTeacher(null); setUsernameInput(""); }} />;
  }

  return (
    <div dir="rtl" className="min-h-screen islamic-entry-bg flex items-center justify-center p-4 font-sans text-slate-800">
      <div className="max-w-md w-full bg-white/95 backdrop-blur-md p-2 rounded-[2rem] shadow-2xl border-2 border-amber-400/70">
        <div className="border border-blue-200 rounded-[1.6rem] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-amber-700 font-bold text-xs tracking-wide">﴿ ورتِّلِ القُرآنَ تَرتيلًا ﴾</p>
            <div className="flex justify-center pt-1"><Logo size="md" /></div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-blue-50 p-1.5 rounded-2xl border border-blue-100">
            <button type="button" onClick={() => setLoginMode("student")} className={`py-2.5 rounded-xl font-bold text-xs transition ${loginMode === "student" ? "bg-blue-800 text-white shadow" : "text-blue-900"}`}>بوابة الطالب</button>
            <button type="button" onClick={() => setLoginMode("teacher")} className={`py-2.5 rounded-xl font-bold text-xs transition ${loginMode === "teacher" ? "bg-blue-800 text-white shadow" : "text-blue-900"}`}>بوابة المعلم</button>
            <button type="button" onClick={() => setLoginMode("supervisor")} className={`py-2.5 rounded-xl font-bold text-xs transition ${loginMode === "supervisor" ? "bg-blue-950 text-white shadow" : "text-blue-950"}`}>بوابة المشرف</button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                {loginMode === "supervisor" ? "أدخل اسم مستخدم المشرف العام" : loginMode === "teacher" ? "أدخل اسم المستخدم الخاص بالمعلم" : "أدخل اسم المستخدم الخاص بالطالب"}
              </label>
              <input required value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} placeholder="اكتب اسم المستخدم هنا..." className="w-full p-3.5 border border-blue-200 rounded-xl text-center focus:outline-none focus:border-blue-700 bg-blue-50/30" />
            </div>
            <button type="submit" className="w-full bg-gradient-to-l from-blue-950 via-blue-800 to-blue-700 hover:from-blue-900 hover:to-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg border border-amber-400/40 transition">
              دخول المنصة
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}