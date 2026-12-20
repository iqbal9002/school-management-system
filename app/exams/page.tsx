"use client";
import { useEffect, useState } from "react";

export default function Exams() {
  const [tab, setTab] = useState<"bulk" | "single" | "list">("bulk");
  const [list, setList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("All");
  const [filterExam, setFilterExam] = useState("All");
  const [filterSubject, setFilterSubject] = useState("All");
  const [viewResult, setViewResult] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // Single Form
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [examType, setExamType] = useState("Mid Term");
  const [subject, setSubject] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [obtainedMarks, setObtainedMarks] = useState("");
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");

  // Bulk Form
  const [bulkClass, setBulkClass] = useState("");
  const [bulkSection, setBulkSection] = useState("All");
  const [bulkExam, setBulkExam] = useState("Mid Term");
  const [bulkSubject, setBulkSubject] = useState("");
  const [bulkTotal, setBulkTotal] = useState("100");
  const [bulkDate, setBulkDate] = useState("");
  const [bulkMarks, setBulkMarks] = useState<any>({});

  const load = async () => {
    try { setList(await (await fetch("/api/exams")).json()); } catch {}
    try { setStudents(await (await fetch("/api/students")).json()); } catch {}
  };
  useEffect(() => { const d = new Date().toISOString().split("T")[0]; setDate(d); setBulkDate(d); load(); }, []);

  const selectStudent = (name: string) => {
    setStudentName(name);
    const s: any = students.find((x: any) => x.name === name);
    if (s) { setStudentClass(s.class || ""); setRollNo(s.roll_no || ""); }
  };

  const getGrade = (obt: number, total: number) => {
    if (total === 0) return "F";
    const p = (obt / total) * 100;
    if (p >= 90) return "A+";
    if (p >= 80) return "A";
    if (p >= 70) return "B";
    if (p >= 60) return "C";
    if (p >= 50) return "D";
    if (p >= 33) return "E";
    return "F";
  };

  const calc = () => {
    const obt = parseInt(obtainedMarks || "0");
    const tot = parseInt(totalMarks || "100");
    const per = tot > 0 ? Math.round((obt / tot) * 100) : 0;
    return { per, grade: getGrade(obt, tot), status: per >= 33 ? "Pass" : "Fail" };
  };
  const { per, grade, status } = calc();

  const resetForm = () => { setStudentName(""); setStudentClass(""); setRollNo(""); setSubject(""); setObtainedMarks(""); setRemarks(""); setEditId(null); };

  const save = async () => {
    if (!studentName.trim()) return alert("Please select student!");
    if (!subject.trim()) return alert("Please enter subject!");
    if (!obtainedMarks) return alert("Please enter obtained marks!");
    if (saving) return; setSaving(true);
    const data = { student_name: studentName.trim(), class: studentClass, roll_no: rollNo, exam_type: examType, subject: subject.trim(), total_marks: parseInt(totalMarks || "100"), obtained_marks: parseInt(obtainedMarks || "0"), percentage: per, grade, status, date, remarks };
    try {
      if (editId) { await fetch("/api/exams", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) }); alert("Result Updated Successfully!"); }
      else {
        const res = await fetch("/api/exams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const text = await res.text();
        const j = text ? JSON.parse(text) : { ok: false };
        if (j.duplicate) { alert("Result already exists!"); setSaving(false); return; }
        if (!j.ok) { alert("Error: " + (j.error || "Please run SQL in Neon first!")); setSaving(false); return; }
        alert("Result Added Successfully!");
      }
    } catch { alert("Server Error. Please run SQL in Neon first!"); }
    resetForm(); await load(); setSaving(false);
  };

  // BULK SAVE ALL - 40 Students in 1 Click
  const saveBulk = async () => {
    if (!bulkClass) return alert("Please select class!");
    if (!bulkSubject.trim()) return alert("Please enter subject!");
    const bulkStudents = students.filter((s: any) => s.class === bulkClass && (bulkSection === "All" || (s.section || "A") === bulkSection));
    if (bulkStudents.length === 0) return alert("No students found in this class!");
    const entries = bulkStudents.map((s: any) => ({ student_name: s.name, class: s.class, roll_no: s.roll_no || "", exam_type: bulkExam, subject: bulkSubject.trim(), total_marks: parseInt(bulkTotal || "100"), obtained_marks: parseInt(bulkMarks[s.id] || "0"), date: bulkDate }));
    const empty = entries.filter((e: any) => !bulkMarks[bulkStudents.find((s: any) => s.name === e.student_name)?.id] && false);
    if (!confirm(`Save results for ${entries.length} students? Class ${bulkClass} - ${bulkSubject} - ${bulkExam}`)) return;
    setSaving(true);
    let saved = 0; let skipped = 0;
    for (const e of entries) {
      const obt = e.obtained_marks;
      const tot = e.total_marks;
      const p = tot > 0 ? Math.round((obt / tot) * 100) : 0;
      const res = await fetch("/api/exams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...e, percentage: p, grade: getGrade(obt, tot), status: p >= 33 ? "Pass" : "Fail", remarks: "" }) });
      const t = await res.text(); const j = t ? JSON.parse(t) : { ok: false };
      if (j.ok) saved++; else skipped++;
    }
    setSaving(false);
    setBulkMarks({});
    await load();
    alert(`Done! Saved: ${saved}, Already Exists: ${skipped}`);
  };

  // Bulk - Mark All Absent (0 Marks)
  const markAllAbsent = () => {
    const bulkStudents = students.filter((s: any) => s.class === bulkClass && (bulkSection === "All" || (s.section || "A") === bulkSection));
    const nm: any = {};
    bulkStudents.forEach((s: any) => { nm[s.id] = "0"; });
    setBulkMarks(nm);
  };

  const startEdit = (r: any) => { setTab("single"); setEditId(r.id); setStudentName(r.student_name); setStudentClass(r.class || ""); setRollNo(r.roll_no || ""); setExamType(r.exam_type || "Mid Term"); setSubject(r.subject || ""); setTotalMarks(String(r.total_marks || 100)); setObtainedMarks(String(r.obtained_marks || "")); setDate(r.date || ""); setRemarks(r.remarks || ""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const del = async (id: number, n: string) => { if (!confirm(`Delete result of ${n}?`)) return; await fetch(`/api/exams?id=${id}`, { method: "DELETE" }); await load(); };

  const sendResultWhatsApp = (r: any) => {
    const s: any = students.find((x: any) => x.name === r.student_name);
    const phone = s?.guardian_phone || s?.phone || "";
    const msg = `Result - ${r.student_name} (Class ${r.class}) - ${r.subject} - ${r.exam_type}: ${r.obtained_marks}/${r.total_marks} = ${r.percentage}% - Grade ${r.grade} - ${r.status} - Smart School Pro`;
    if (phone) window.open(`https://wa.me/92${phone.replace(/^0/, "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(msg)}`, "_blank");
    else { navigator.clipboard.writeText(msg); alert("Phone not found. Message copied."); }
  };

  const getPosition = (name: string, cls: string) => {
    const classTotals: any = {};
    list.filter((x: any) => x.class === cls).forEach((r: any) => { if (!classTotals[r.student_name]) classTotals[r.student_name] = 0; classTotals[r.student_name] += r.obtained_marks || 0; });
    const sorted = Object.keys(classTotals).sort((a: any, b: any) => classTotals[b] - classTotals[a]);
    const pos = sorted.indexOf(name) + 1;
    return pos > 0 ? `#${pos}` : "-";
  };

  const printReportCard = (name: string) => {
    const results = list.filter((x: any) => x.student_name === name);
    const s: any = students.find((x: any) => x.name === name);
    const totalObt = results.reduce((a: any, b: any) => a + (b.obtained_marks || 0), 0);
    const totalMax = results.reduce((a: any, b: any) => a + (b.total_marks || 0), 0);
    const avg = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;
    const rows = results.map((r: any) => `<tr><td>${r.subject}</td><td>${r.exam_type}</td><td>${r.obtained_marks} / ${r.total_marks}</td><td>${r.percentage}%</td><td>${r.grade}</td><td>${r.status}</td></tr>`).join("");
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><title>Report Card - ${name}</title></head><body style="font-family:sans-serif;padding:20px"><div style="border:2px solid #6366f1;border-radius:12px;padding:20px;max-width:600px;margin:0 auto"><h2 style="text-align:center;margin:0">Smart School Pro</h2><p style="text-align:center;color:#666">Report Card</p><hr><p><b>Student:</b> ${name} | <b>Class:</b> ${s?.class || ""} | <b>Roll No:</b> ${s?.roll_no || ""} | <b>Position:</b> ${getPosition(name, s?.class || "")}</p><table border="1" cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px"><tr><th>Subject</th><th>Exam</th><th>Marks</th><th>%</th><th>Grade</th><th>Status</th></tr>${rows}</table><p><b>Total:</b> ${totalObt} / ${totalMax} | <b>Average:</b> ${avg}% | <b>Overall Grade:</b> ${getGrade(totalObt, totalMax)}</p><div style="display:flex;justify-content:space-between;margin-top:30px;font-size:12px"><span>Teacher Sign</span><span>Principal Sign</span></div></div><script>window.print()</script></body></html>`);
    w.document.close();
  };

  const exportCSV = () => {
    const header = "Student,Class,Roll,Exam,Subject,Total,Obtained,Percentage,Grade,Status,Date\n";
    const rows = filtered.map((r: any) => `"${r.student_name}","${r.class}","${r.roll_no || ""}","${r.exam_type}","${r.subject}","${r.total_marks}","${r.obtained_marks}","${r.percentage}","${r.grade}","${r.status}","${r.date}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "results.csv"; a.click();
  };

  const classes = [...new Set(students.map((s: any) => s.class).filter(Boolean))];
  const allClasses = ["Play Group", "Nursery", "KG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const subjects = [...new Set(list.map((x: any) => x.subject).filter(Boolean))];
  const examTypes = ["Mid Term", "Final Term", "Monthly Test", "Weekly Test", "Annual Exam"];
  const sections = ["All", "A", "B", "C", "D"];

  let filtered = list.filter((r: any) => {
    const ms = (r.student_name || "").toLowerCase().includes(search.toLowerCase());
    const mc = filterClass === "All" || r.class === filterClass;
    const me = filterExam === "All" || r.exam_type === filterExam;
    const msub = filterSubject === "All" || r.subject === filterSubject;
    return ms && mc && me && msub;
  });

  const bulkStudents = students.filter((s: any) => bulkClass && s.class === bulkClass && (bulkSection === "All" || (s.section || "A") === bulkSection));

  const studentTotals: any = {};
  list.forEach((r: any) => { if (!studentTotals[r.student_name]) studentTotals[r.student_name] = { obt: 0, total: 0, count: 0, class: r.class }; studentTotals[r.student_name].obt += r.obtained_marks || 0; studentTotals[r.student_name].total += r.total_marks || 0; studentTotals[r.student_name].count++; });
  const toppers = Object.keys(studentTotals).map((name: any) => ({ name, ...studentTotals[name], avg: studentTotals[name].total > 0 ? Math.round((studentTotals[name].obt / studentTotals[name].total) * 100) : 0 })).sort((a: any, b: any) => b.avg - a.avg).slice(0, 3);

  const totalResults = filtered.length;
  const passCount = filtered.filter((x: any) => x.status === "Pass").length;
  const failCount = filtered.filter((x: any) => x.status === "Fail").length;
  const avgPer = totalResults > 0 ? Math.round(filtered.reduce((a: any, b: any) => a + (b.percentage || 0), 0) / totalResults) : 0;
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, boxSizing: "border-box", background: "white" };

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", padding: "24px 18px", borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42, lineHeight: 1 }}>📝</div>
        <h1 style={{ margin: "6px 0 4px 0", fontSize: 28 }}>Exams & Results System</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Average: {avgPer}% | Pass: {passCount} | Fail: {failCount} | Students: {students.length}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 14, background: "white", padding: 6, borderRadius: 14 }}>
        <button onClick={() => setTab("bulk")} style={{ background: tab === "bulk" ? "#6366f1" : "transparent", color: tab === "bulk" ? "white" : "#475569", border: "none", padding: "12px 8px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 13 }}>Bulk Entry - Full Class</button>
        <button onClick={() => setTab("single")} style={{ background: tab === "single" ? "#6366f1" : "transparent", color: tab === "single" ? "white" : "#475569", border: "none", padding: "12px 8px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 13 }}>Single Entry</button>
        <button onClick={() => setTab("list")} style={{ background: tab === "list" ? "#6366f1" : "transparent", color: tab === "list" ? "white" : "#475569", border: "none", padding: "12px 8px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 13 }}>All Results ({filtered.length})</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 12 }}>
        {[
          { v: String(totalResults), l: "Total Results", c: "#6366f1", i: "📋" },
          { v: String(passCount), l: "Pass", c: "#22c55e", i: "✅" },
          { v: String(failCount), l: "Fail", c: "#ef4444", i: "❌" },
          { v: `${avgPer}%`, l: "Average", c: "#f59e0b", i: "📊" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: 104, boxSizing: "border-box" }}>
            <div style={{ fontSize: 22 }}>{x.i}</div>
            <div style={{ fontSize: 18, fontWeight: "800", color: x.c, marginTop: 5 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{x.l}</div>
          </div>
        ))}
      </div>

      {tab === "bulk" && (
        <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
          <h3 style={{ margin: "0 0 4px 0" }}>Bulk Entry - One Class, One Subject, All Students Together</h3>
          <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 12px 0" }}>Example: Class 9th - Section A - Mid Term - English - 40 students in one page</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <select value={bulkClass} onChange={(e) => setBulkClass(e.target.value)} style={inputStyle}><option value="">Select Class *</option>{allClasses.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
            <select value={bulkSection} onChange={(e) => setBulkSection(e.target.value)} style={inputStyle}><option value="All">All Sections</option><option>A</option><option>B</option><option>C</option><option>D</option></select>
            <select value={bulkExam} onChange={(e) => setBulkExam(e.target.value)} style={inputStyle}>{examTypes.map((e: any) => <option key={e} value={e}>{e}</option>)}</select>
            <input placeholder="Subject * - e.g. English" value={bulkSubject} onChange={(e) => setBulkSubject(e.target.value)} style={inputStyle} />
            <input placeholder="Total Marks" type="number" value={bulkTotal} onChange={(e) => setBulkTotal(e.target.value)} style={inputStyle} />
            <input type="date" value={bulkDate} onChange={(e) => setBulkDate(e.target.value)} style={inputStyle} />
          </div>
          {bulkClass && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <b>Students in Class {bulkClass} {bulkSection !== "All" ? `- Section ${bulkSection}` : ""} ({bulkStudents.length})</b>
                <button onClick={markAllAbsent} style={{ background: "#fee2e2", border: "none", padding: "8px 12px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Mark All 0 (Absent)</button>
              </div>
              {bulkStudents.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 16 }}>No students in this class. Please add students first.</p>}
              {bulkStudents.map((s: any) => {
                const m = bulkMarks[s.id] || "";
                const p = m !== "" ? Math.round((parseInt(m || "0") / parseInt(bulkTotal || "100")) * 100) : 0;
                return (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f1f5f9", gap: 8 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", flex: 1 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#6366f1", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>{s.name.charAt(0).toUpperCase()}</div>
                      <div><b style={{ fontSize: 14 }}>{s.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>Roll {s.roll_no || "-"} • Section {s.section || "A"}</div></div>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: "bold", color: p >= 33 ? "#22c55e" : m === "" ? "#94a3b8" : "#ef4444" }}>{m === "" ? "" : `${p}% - ${getGrade(parseInt(m || "0"), parseInt(bulkTotal || "100"))}`}</span>
                      <input placeholder="Marks" type="number" value={m} onChange={(e) => setBulkMarks({ ...bulkMarks, [s.id]: e.target.value })} style={{ ...inputStyle, width: 110, padding: 9 }} />
                    </div>
                  </div>
                );
              })}
              {bulkStudents.length > 0 && <button onClick={saveBulk} disabled={saving} style={{ background: "#22c55e", color: "white", padding: 14, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 14, cursor: "pointer", fontSize: 15 }}>{saving ? "Saving All..." : `Save All ${bulkStudents.length} Results in One Click`}</button>}
            </div>
          )}
        </div>
      )}

      {tab === "single" && (
        <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
          <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Result" : "Add Single Result - For One Student Only"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <select value={studentName} onChange={(e) => selectStudent(e.target.value)} style={inputStyle}><option value="">Select Student *</option>{students.map((s: any) => <option key={s.id} value={s.name}>{s.name} - Class {s.class}</option>)}</select>
            <input placeholder="Class" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} style={inputStyle} />
            <input placeholder="Roll No" value={rollNo} onChange={(e) => setRollNo(e.target.value)} style={inputStyle} />
            <select value={examType} onChange={(e) => setExamType(e.target.value)} style={inputStyle}>{examTypes.map((e: any) => <option key={e} value={e}>{e}</option>)}</select>
            <input placeholder="Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />
            <input placeholder="Total Marks" type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} style={inputStyle} />
            <input placeholder="Obtained Marks *" type="number" value={obtainedMarks} onChange={(e) => setObtainedMarks(e.target.value)} style={inputStyle} />
            <div><label style={{ fontSize: 12, color: "#64748b" }}>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} /></div>
            <input placeholder="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ background: "#eff6ff", padding: 12, borderRadius: 10, marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: "bold" }}>
            <span>Percentage: {per}%</span><span>Grade: {grade}</span><span style={{ color: status === "Pass" ? "#22c55e" : "#ef4444" }}>{status}</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={save} disabled={saving} style={{ background: editId ? "#f59e0b" : "#6366f1", color: "white", padding: "14px 18px", border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", cursor: "pointer", fontSize: 15, flex: 1 }}>{saving ? "Saving..." : editId ? "Update Result" : "Add Result"}</button>
            {editId && <button onClick={resetForm} style={{ background: "#e5e7eb", border: "none", padding: "0 20px", borderRadius: 12, fontWeight: "bold", cursor: "pointer" }}>Cancel</button>}
          </div>
        </div>
      )}

      {tab === "list" && (
        <>
          {toppers.length > 0 && (
            <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14 }}>
              <h3 style={{ margin: "0 0 10px 0" }}>Top 3 Toppers</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {toppers.map((t: any, idx: number) => (
                  <div key={t.name} style={{ background: idx === 0 ? "#fefce8" : "#f8fafc", padding: 12, borderRadius: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 24 }}>{idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}</div>
                    <b style={{ fontSize: 14 }}>{t.name}</b>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Class {t.class} • {t.avg}% • {t.obt}/{t.total}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {failCount > 0 && (
            <div style={{ background: "#fef2f2", padding: 14, borderRadius: 14, marginTop: 12, border: "1px solid #fecaca" }}>
              <b style={{ color: "#991b1b" }}>Fail Students - Need Attention ({failCount})</b>
              {filtered.filter((x: any) => x.status === "Fail").slice(0, 5).map((r: any) => (
                <div key={r.id} style={{ fontSize: 13, padding: "4px 0" }}>{r.student_name} - Class {r.class} - {r.subject} - {r.obtained_marks}/{r.total_marks} ({r.percentage}%)</div>
              ))}
            </div>
          )}
          <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input placeholder="Search Student..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 160 }} />
            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Classes</option>{classes.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
            <select value={filterExam} onChange={(e) => setFilterExam(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Exams</option>{examTypes.map((e: any) => <option key={e} value={e}>{e}</option>)}</select>
            <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Subjects</option>{subjects.map((s: any) => <option key={s} value={s}>{s}</option>)}</select>
            <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
          </div>
          <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
            <h3 style={{ margin: 0 }}>All Results ({filtered.length})</h3>
            {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 20 }}>No results found.</p>}
            {filtered.map((r: any) => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 200 }}>
                  <div style={{ width: 48, height: 48, minWidth: 48, borderRadius: "50%", background: r.status === "Pass" ? "#22c55e" : "#ef4444", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>{r.student_name.charAt(0).toUpperCase()}</div>
                  <div>
                    <b style={{ fontSize: 15 }}>{r.student_name} <span style={{ fontSize: 11, background: "#e0e7ff", padding: "2px 8px", borderRadius: 10 }}>Position {getPosition(r.student_name, r.class)}</span> <span style={{ fontSize: 11, background: r.status === "Pass" ? "#dcfce7" : "#fee2e2", padding: "2px 8px", borderRadius: 10 }}>{r.status} • {r.grade}</span></b>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Class {r.class} • Roll {r.roll_no || "-"} • {r.subject} • {r.exam_type}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{r.obtained_marks} / {r.total_marks} • {r.percentage}% • {r.date}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  <button onClick={() => setViewResult(r)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>View</button>
                  <button onClick={() => startEdit(r)} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Edit</button>
                  <button onClick={() => printReportCard(r.student_name)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Report Card</button>
                  <button onClick={() => sendResultWhatsApp(r)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>WhatsApp</button>
                  <button onClick={() => del(r.id, r.student_name)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {viewResult && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 500 }}>
            <h2 style={{ margin: "0 0 4px 0", textAlign: "center" }}>{viewResult.student_name}</h2>
            <p style={{ textAlign: "center", color: "#64748b", margin: 0 }}>Class {viewResult.class} • {viewResult.subject} • {viewResult.exam_type} • Position {getPosition(viewResult.student_name, viewResult.class)}</p>
            <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, marginTop: 14, fontSize: 14, lineHeight: 1.9 }}>
              <div><b>Obtained:</b> {viewResult.obtained_marks} / {viewResult.total_marks}</div>
              <div><b>Percentage:</b> {viewResult.percentage}%</div>
              <div><b>Grade:</b> {viewResult.grade}</div>
              <div><b>Status:</b> {viewResult.status}</div>
              <div><b>Date:</b> {viewResult.date}</div>
              <div><b>Remarks:</b> {viewResult.remarks || "-"}</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={() => printReportCard(viewResult.student_name)} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Print Report Card</button>
              <button onClick={() => setViewResult(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <a href="/dashboard" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Dashboard</a>
        <a href="/home" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Home</a>
      </div>
    </div>
  );
}